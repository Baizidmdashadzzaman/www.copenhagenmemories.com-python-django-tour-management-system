from django import forms
from django.contrib.auth.models import User
from django.core.exceptions import ValidationError
from django.db.models import Q
from accounts.models import Booking, BookingParticipant, Tour, Customer, TourPricing, TourSchedule, TourReview, SouvenirOrder, TourTimeSlot
from decimal import Decimal
import json

class TourReviewForm(forms.ModelForm):


    class Meta:
        model = TourReview
        fields = ['overall_rating', 'title', 'review']
        widgets = {
            'overall_rating': forms.RadioSelect(choices=[(i, i) for i in range(1, 6)]),
            'title': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Title of your review'}),
            'review': forms.Textarea(attrs={'class': 'form-control', 'rows': 4, 'placeholder': 'Share your experience...'}),
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields['overall_rating'].widget.attrs.update({'class': 'rating-selection'})


class FrontendBookingForm(forms.ModelForm):
    """Booking form for frontend customers"""

    # Additional fields for participant management
    participants_data = forms.CharField(widget=forms.HiddenInput(), required=False)
    coupon_code = forms.CharField(max_length=50, required=False, widget=forms.TextInput(attrs={
        'class': 'form-control',
        'placeholder': 'Enter coupon code (optional)'
    }))

    # Override some fields for better UX
    tour_date = forms.DateField(
        widget=forms.DateInput(attrs={
            'class': 'form-control',
            'type': 'date',
            'required': True
        }),
        required=True
    )

    tour_time = forms.TimeField(
        widget=forms.TimeInput(attrs={
            'class': 'form-control',
            'type': 'time'
        }),
        required=False
    )

    tour_time_slot = forms.ModelChoiceField(
        queryset=TourTimeSlot.objects.none(),
        required=True,
        widget=forms.Select(attrs={
            'class': 'form-select',
            'required': True
        }),
        empty_label='Select Time Slot'
    )

    contact_name = forms.CharField(
        widget=forms.TextInput(attrs={
            'class': 'form-control',
            'placeholder': 'Full name',
            'required': True
        }),
        required=True
    )

    contact_email = forms.EmailField(
        widget=forms.EmailInput(attrs={
            'class': 'form-control',
            'placeholder': 'Email address',
            'required': True
        }),
        required=True
    )

    contact_phone = forms.CharField(
        widget=forms.TextInput(attrs={
            'class': 'form-control',
            'placeholder': 'Phone number',
            'required': True
        }),
        required=True
    )

    special_requirements = forms.CharField(
        widget=forms.Textarea(attrs={
            'class': 'form-control',
            'rows': 3,
            'placeholder': 'Any special requirements or dietary restrictions?'
        }),
        required=False
    )

    pickup_location = forms.CharField(
        widget=forms.Textarea(attrs={
            'class': 'form-control',
            'rows': 3,
            'placeholder': 'Pickup location (if applicable)'
        }),
        required=False
    )

    customer_notes = forms.CharField(
        widget=forms.Textarea(attrs={
            'class': 'form-control',
            'rows': 3,
            'placeholder': 'Additional notes'
        }),
        required=False
    )

    country = forms.CharField(
        widget=forms.TextInput(attrs={
            'class': 'form-control',
            'placeholder': 'Country',
            'required': False
        }),
        required=False
    )

    tour_type = forms.ChoiceField(
        choices=[('normal', 'Normal Tour'), ('private', 'Private Tour')],
        initial='normal',
        required=False,
        widget=forms.RadioSelect(attrs={'class': 'form-check-input'})
    )

    class Meta:
        model = Booking
        fields = [
            'tour', 'tour_type', 'schedule', 'tour_date', 'tour_time', 'tour_time_slot',
            'contact_name', 'contact_email', 'contact_phone',
            'special_requirements', 'pickup_location', 'customer_notes','country'
        ]

    def __init__(self, *args, **kwargs):
        self.tour = kwargs.pop('tour', None)
        self.user = kwargs.pop('user', None)
        super().__init__(*args, **kwargs)

        if self.tour:
            # Set the tour field as hidden since we're booking for a specific tour
            self.fields['tour'].initial = self.tour
            self.fields['tour'].widget = forms.HiddenInput()

            # Filter schedules for this tour
            self.fields['schedule'].queryset = TourSchedule.objects.filter(
                tour=self.tour,
                status='available'
            ).order_by('date', 'start_time')

            # If no schedules, make it optional
            if not self.fields['schedule'].queryset.exists():
                self.fields['schedule'].required = False

            # Load dynamic timeslots for the tour
            from accounts.models import TourTimeSlot
            self.fields['tour_time_slot'].queryset = TourTimeSlot.objects.filter(tour=self.tour).select_related('time_slot').order_by('time_slot__name')
            self.fields['tour_time_slot'].label_from_instance = lambda obj: obj.time_slot.name
        else:
            self.fields['tour'].queryset = Tour.objects.filter(status='active')

    def clean_tour_type(self):
        tour_type = self.cleaned_data.get('tour_type') or 'normal'
        if self.tour and self.tour.private_statue != 'yes':
            return 'normal'
        return tour_type

    def clean(self):
        cleaned_data = super().clean()
        tour_date = cleaned_data.get('tour_date')
        tour_time_slot = cleaned_data.get('tour_time_slot')
        if tour_date and tour_time_slot and self.tour:
            from accounts.models import TourBlackoutDate
            is_blocked = TourBlackoutDate.objects.filter(
                tour=self.tour,
                start_date__lte=tour_date,
                end_date__gte=tour_date
            ).filter(
                Q(tour_time_slot__isnull=True) | Q(tour_time_slot=tour_time_slot)
            ).exists()
            if is_blocked:
                self.add_error('tour_date', ValidationError(
                    "This date and time slot are not available for booking."
                ))

        participants_data = self.data.get('participants_data')

        if not participants_data:
            raise ValidationError("At least one participant is required.")

        try:
            participants = json.loads(participants_data)
            if not participants:
                raise ValidationError("At least one participant is required.")
            
            num_participants = len(participants)
            if self.tour:
                if self.tour.min_participants and num_participants < self.tour.min_participants:
                    raise ValidationError(f"This tour requires a minimum of {self.tour.min_participants} people.")
                if self.tour.max_participants and num_participants > self.tour.max_participants:
                    raise ValidationError(f"This tour allows a maximum of {self.tour.max_participants} people.")
                    
        except (json.JSONDecodeError, TypeError):
            raise ValidationError("Invalid participant data.")

        return cleaned_data


class ParticipantForm(forms.Form):
    """Form for individual participant details"""
    participant_type = forms.ChoiceField(
        choices=[
            ('adult', 'Adult'),
            ('child', 'Child (2-12 years)'),
            ('infant', 'Infant (0-2 years)')
        ],
        widget=forms.Select(attrs={'class': 'form-select participant-type'})
    )

    first_name = forms.CharField(
        widget=forms.TextInput(attrs={
            'class': 'form-control',
            'placeholder': 'First name',
            'required': True
        })
    )

    last_name = forms.CharField(
        widget=forms.TextInput(attrs={
            'class': 'form-control',
            'placeholder': 'Last name',
            'required': True
        })
    )

    age = forms.IntegerField(
        widget=forms.NumberInput(attrs={
            'class': 'form-control',
            'placeholder': 'Age',
            'min': 0,
            'max': 100
        }),
        required=False
    )

    email = forms.EmailField(
        widget=forms.EmailInput(attrs={
            'class': 'form-control',
            'placeholder': 'Email (optional)'
        }),
        required=False
    )

    phone = forms.CharField(
        widget=forms.TextInput(attrs={
            'class': 'form-control',
            'placeholder': 'Phone (optional)'
        }),
        required=False
    )

    special_requirements = forms.CharField(
        widget=forms.Textarea(attrs={
            'class': 'form-control',
            'rows': 2,
            'placeholder': 'Special requirements (optional)'
        }),
        required=False
    )


class SouvenirOrderForm(forms.ModelForm):
    class Meta:
        model = SouvenirOrder
        fields = [
            'first_name', 'last_name', 'email', 'phone',
            'delivery_method', 'pickup_location', 'pickup_date', 'pickup_time',
            'address', 'city', 'postal_code',
        ]
        widgets = {
            'first_name': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'First Name', 'required': True}),
            'last_name': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Last Name', 'required': True}),
            'email': forms.EmailInput(attrs={'class': 'form-control', 'placeholder': 'Email Address', 'required': True}),
            'phone': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Phone Number', 'required': True}),
            'delivery_method': forms.Select(attrs={'class': 'form-select', 'id': 'id_delivery_method'}),
            'pickup_location': forms.Select(attrs={'class': 'form-select'}),
            'pickup_date': forms.DateInput(attrs={'class': 'form-control', 'type': 'date'}),
            'pickup_time': forms.TimeInput(attrs={'class': 'form-control', 'type': 'time'}),
            'address': forms.Textarea(attrs={'class': 'form-control', 'rows': 3, 'placeholder': 'Shipping Address'}),
            'city': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'City'}),
            'postal_code': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Postal Code'}),
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        from accounts.models import SouvenirPickuplocation
        self.fields['pickup_location'].queryset = SouvenirPickuplocation.objects.filter(status='active')
        self.fields['pickup_location'].required = False
        self.fields['pickup_date'].required = False
        self.fields['pickup_time'].required = False
        self.fields['address'].required = False
        self.fields['city'].required = False
        self.fields['postal_code'].required = False

    def clean(self):
        cleaned_data = super().clean()
        delivery_method = cleaned_data.get('delivery_method')

        if delivery_method == 'pickup':
            if not cleaned_data.get('pickup_location'):
                self.add_error('pickup_location', 'Please select a pickup location.')
            if not cleaned_data.get('pickup_date'):
                self.add_error('pickup_date', 'Please select a pickup date.')
            if not cleaned_data.get('pickup_time'):
                self.add_error('pickup_time', 'Please select a pickup time.')
        else:
            if not cleaned_data.get('address'):
                self.add_error('address', 'Please enter a shipping address.')
            if not cleaned_data.get('city'):
                self.add_error('city', 'Please enter a city.')
            if not cleaned_data.get('postal_code'):
                self.add_error('postal_code', 'Please enter a postal code.')

        return cleaned_data


