export interface Slider {
  id: number;
  image: string;
  title?: string | null;
  title_dk?: string | null;
  subtitle?: string | null;
  subtitle_dk?: string | null;
  button_text?: string;
  button_text_dk?: string;
  link_url?: string;
  display_order?: number;
  status?: string;
}

export interface Category {
  id: number;
  name: string;
  name_dk?: string;
  slug: string;
  description?: string;
  image?: string;
  icon?: string;
  tour_count?: number;
}

export interface City {
  id: number;
  name: string;
  name_dk?: string;
  slug: string;
  description?: string;
  image?: string;
  country_name?: string;
  tour_count?: number;
}

export interface DestinationRegion {
  id: number;
  name: string;
  name_dk?: string;
  slug: string;
  image?: string;
  tour_count?: number;
}

export interface TourImage {
  id: number;
  image: string;
  caption?: string;
  caption_dk?: string;
  is_featured?: boolean;
}

export interface TourHighlight {
  id: number;
  highlight: string;
  highlight_dk?: string;
}

export interface TourItinerary {
  id: number;
  step_number?: number;
  day_title?: string;
  title: string;
  title_dk?: string;
  description: string;
  description_dk?: string;
  duration?: string;
  duration_minutes?: number;
  location?: string;
}

export interface TourPricingOption {
  id: number;
  participant_type: string;
  min_age?: number;
  max_age?: number;
  price: string;
  price_private?: string | null;
  currency?: string;
  description?: string;
  description_dk?: string;
  is_active?: boolean;
}

export interface TourTimeSlot {
  id: number;
  name: string;
  status?: string;
}

export interface TourReview {
  id: number;
  customer_name: string;
  customer_image?: string | null;
  overall_rating: number;
  title?: string;
  review: string;
  verified_booking?: boolean;
  created_at: string;
}

export interface TeamMember {
  id: number;
  name: string;
  image?: string | null;
  address?: string;
  full_details?: string;
  facebook?: string;
  twitter?: string;
  instagram?: string;
  linkedin?: string;
  pinterest?: string;
}

export interface PickupLocation {
  id: number;
  name?: string;
  title?: string;
  address?: string;
  city?: string;
  phone?: string;
  opening_hours?: string;
}

export interface Tour {
  id: number;
  title: string;
  title_dk?: string;
  slug: string;
  slug_id: string;
  short_description?: string;
  short_description_dk?: string;
  short_description_private?: string;
  short_description_dk_private?: string;
  description?: string;
  description_dk?: string;
  main_image: string;
  images?: TourImage[];
  video_url?: string;
  duration_hours?: string | null;
  duration_text?: string;
  base_price: string | number;
  base_price_private?: string | number | null;
  private_statue?: string;
  original_price?: string | number;
  before_discount_price?: string | null;
  before_discount_price_statue?: string;
  before_discount_price_text?: string;
  currency?: string;
  difficulty_level?: string;
  meeting_point?: string;
  meeting_point_dk?: string;
  meeting_point_latitude?: number | null;
  meeting_point_longitude?: number | null;
  min_participants?: number;
  max_participants?: number;
  min_participants_private?: number | null;
  max_participants_private?: number | null;
  age_restriction?: string;
  instant_confirmation?: boolean;
  free_cancellation?: boolean;
  cancellation_hours?: number;
  mobile_ticket?: boolean;
  skip_the_line?: boolean;
  live_guide?: boolean;
  audio_guide?: boolean;
  wheelchair_accessible?: boolean;
  languages_offered?: string;
  start_date?: string;
  end_date?: string;
  calculated_average_rating: number;
  calculated_total_reviews: number;
  is_featured?: boolean;
  is_bestseller?: boolean;
  status?: string;
  rank?: number;
  category?: Category;
  city?: City;
  destination_region?: DestinationRegion;
  supplier?: any;
  highlights?: TourHighlight[];
  included_items?: Array<{ id: number; item: string; item_dk?: string }>;
  excluded_items?: Array<{ id: number; item: string; item_dk?: string }>;
  itinerary_steps?: TourItinerary[];
  requirements?: Array<{ id: number; requirement: string; requirement_dk?: string }>;
  faqs?: Array<{ id: number; question: string; question_dk?: string; answer: string; answer_dk?: string }>;
  time_slots?: TourTimeSlot[];
  pricing_options?: TourPricingOption[];
  reviews?: TourReview[];
  related_tours?: Tour[];
}

export interface FeatureSection {
  id: number;
  title: string;
  title_dk?: string;
  short_description?: string;
  short_description_dk?: string;
  description?: string;
  description_dk?: string;
  banner?: string;
  is_banner_showing?: boolean;
  status?: string;
  rank?: number;
  tours: Tour[];
}

export interface BikeAddonItem {
  id: number;
  title: string;
  image?: string;
  description?: string;
}

export interface BikeAddon {
  id: number;
  price: string;
  addon: BikeAddonItem;
}

export interface Bike {
  id: number;
  title: string;
  title_dk?: string;
  slug: string;
  image: string;
  price: string | number;
  show_discount?: boolean;
  price_before_disount?: string | null;
  shortdescription?: string;
  description?: string;
  gear_info?: string;
  top_speed_info?: string;
  pickup_location?: string;
  is_electric?: boolean;
  is_unisex?: boolean;
  is_helmet_recommended?: boolean;
  rank?: number;
  addons?: BikeAddon[];
}

export interface Souvenir {
  id: number;
  title: string;
  title_dk?: string;
  slug_id?: string;
  image: string;
  price: string | number;
  before_discount_price?: string | null;
  before_discount_price_statue?: string;
  before_discount_price_text?: string;
  description?: string;
  description_dk?: string;
  stock: number;
  status?: string;
  created_at?: string;
}

export interface CartItem {
  id: string;
  productId: number;
  type: 'souvenir' | 'tour' | 'bike';
  title: string;
  price: number;
  quantity: number;
  image: string;
  details?: {
    date?: string;
    timeSlot?: string;
    participants?: number;
    rentalDays?: number;
    pickupLocation?: string;
  };
}

export interface CustomerUser {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  address?: string;
}

export interface Review {
  id: number;
  name: string;
  address?: string;
  image?: string;
  review: string;
  review_dk?: string;
  rating: number;
  provider?: string;
  providerimage?: string;
  created_at?: string;
}

export interface BlogPost {
  id: number;
  title: string;
  title_dk?: string;
  slug: string;
  featured_image: string;
  excerpt?: string;
  excerpt_dk?: string;
  author_name?: string;
  created_at: string;
}

export interface FAQ {
  id: number;
  qus_en: string;
  qus_dk?: string;
  ans_en: string;
  ans_dk?: string;
  is_featured?: boolean;
}

export interface HomePageData {
  sliders: Slider[];
  categories: Category[];
  destinations?: DestinationRegion[];
  cities?: City[];
  featured_tours: Tour[];
  popular_tours: Tour[];
  all_tours: Tour[];
  feature_sections: FeatureSection[];
  bikes: Bike[];
  souvenirs: Souvenir[];
  customer_reviews: Review[];
  featured_blogs: BlogPost[];
  faqs: FAQ[];
  team_members?: TeamMember[];
}

export interface SiteSettings {
  id?: number;
  site_name?: string;
  site_logo?: string | null;
  site_logo_dark?: string | null;
  site_favicon?: string | null;
  site_email?: string;
  site_phone?: string;
  site_address?: string;
  site_description?: string;
  cvr_number?: string;
  shipping_charge?: string;
  fb_link?: string;
  x_link?: string;
  insta_link?: string;
  linkdin_link?: string;
  pintrest_link?: string;
}

export interface SiteConfigResponse {
  settings: SiteSettings;
  menus?: any[];
}

export interface CmsPage {
  id: number;
  title: string;
  title_dk?: string;
  slug: string;
  image?: string | null;
  content?: string;
  content_dk?: string;
  meta_title?: string;
  meta_description?: string;
  display_section?: string;
  is_active?: boolean;
}
