import { HomePageData, Tour, Bike, Souvenir, Category, BlogPost, Review, FAQ, Slider, FeatureSection } from '@/types';

export const MOCK_SLIDERS: Slider[] = [
  {
    id: 4,
    image: 'http://127.0.0.1:8000/media/sliders/359436fc-5d6e-4c49-a14c-33775419e09e.jpg',
    title: 'Experience Copenhagen Like a Local',
    subtitle: 'Guided tours, bike rentals & canal experiences',
    button_text: 'Explore Tours',
    link_url: '/tours'
  },
  {
    id: 5,
    image: 'http://127.0.0.1:8000/media/sliders/a7e3240e-7c58-48bc-b2cf-3221faee31cf.jpg',
    title: 'Cycle the World’s Bike Capital',
    subtitle: 'Comfortable step-through cruisers & Bosch e-bikes',
    button_text: 'Rent a Bike',
    link_url: '/bikes'
  },
  {
    id: 6,
    image: 'http://127.0.0.1:8000/media/sliders/1aef4ee8-4039-4fdc-98aa-9e32ff980ea2.jpg',
    title: 'Canal Cruises & Historic Palaces',
    subtitle: 'Discover Nyhavn, Amalienborg & Little Mermaid',
    button_text: 'View Canal Tours',
    link_url: '/tours?category=walking-tours'
  }
];

export const MOCK_CATEGORIES: Category[] = [
  { id: 4, name: 'Walking Tours', slug: 'walking-tours', image: 'http://127.0.0.1:8000/media/categories/a729fa138aa9ae2e6842561c2ad97d738513acb442cd2de099a0ab4cd0313e0b.avif', tour_count: 3 },
  { id: 7, name: 'Bike Tours', slug: 'bike-tours', image: 'http://127.0.0.1:8000/media/categories/47d762f64737c7b5c3f4a6e6adc48b99b225b701f929c5786e7e084724fd9ee4.avif', tour_count: 4 },
  { id: 3, name: 'Adventure', slug: 'adventure', image: 'http://127.0.0.1:8000/media/categories/f5685284c30f09cc5754e0b9e70a5cea601026f644952e4da39c9846fc189a3e.avif', tour_count: 1 },
  { id: 2, name: 'Culture', slug: 'culture', image: 'http://127.0.0.1:8000/media/categories/1.avif', tour_count: 2 },
  { id: 1, name: 'City Breaks', slug: 'city-breaks', image: 'http://127.0.0.1:8000/media/categories/city-breaks.avif', tour_count: 2 }
];

export const MOCK_TOURS: Tour[] = [
  {
    id: 4,
    title: 'Copenhagen: Guided Bike Tour with Christiania Visit',
    slug: 'copenhagen-highlights-bike-tour-nyhavn-palaces-the-little-mermaid-private-copenhagen-bike-tour',
    slug_id: 'copenhagen-highlights-bike-tour-nyhavn-palaces-the-little-mermaid-private-copenhagen-bike-tour-4',
    short_description: 'Discover Copenhagen’s most famous attractions in just 2.5 hours on a guided bike tour. Enjoy Nyhavn, Royal palaces, the Little Mermaid, Christiania, and many more iconic locations.',
    description: 'Pedal like a true Dane across the bike-friendly bridges, Christianshavn canals, The Little Mermaid statue, and Citadel gardens on high-quality Danish city bikes.',
    main_image: 'http://127.0.0.1:8000/media/tours/Uma_nyhavn_cphmem_01.png',
    duration_hours: '2.50',
    base_price: '59.00',
    before_discount_price: '79.00',
    before_discount_price_statue: 'active',
    difficulty_level: 'easy',
    meeting_point: 'Borgergade 30, 1300 København',
    calculated_average_rating: 4.9,
    calculated_total_reviews: 142,
    is_featured: true,
    is_bestseller: true,
    instant_confirmation: true,
    free_cancellation: true,
    mobile_ticket: true,
    live_guide: true,
    category: { id: 7, name: 'Bike Tours', slug: 'bike-tours' },
    city: { id: 1, name: 'Copenhagen', slug: 'copenhagen' }
  },
  {
    id: 2,
    title: 'Copenhagen: Walking Tour with Canal Ride & Royal Guard March',
    slug: 'walk-canal-tour-copenhagen-highlights-changing-of-the-guards',
    slug_id: 'walk-canal-tour-copenhagen-highlights-changing-of-the-guards-2',
    short_description: 'Discover Copenhagen’s most famous attractions in just 2.5 hours on a guided walking tour. Explore Christiansborg Palace, Nyhavn, and scenic electric harbor ferry ride.',
    description: 'Experience the colorful postcard-perfect harbor of Nyhavn, stroll past the Royal Danish Theater, Amalienborg Palace, and discover secret courtyards with local guides.',
    main_image: 'http://127.0.0.1:8000/media/tours/Pic_for_website_.png',
    duration_hours: '2.50',
    base_price: '49.00',
    before_discount_price: '69.00',
    before_discount_price_statue: 'active',
    difficulty_level: 'easy',
    meeting_point: 'Niels Brock Gade 9, 1574 København',
    calculated_average_rating: 5.0,
    calculated_total_reviews: 98,
    is_featured: true,
    is_bestseller: true,
    instant_confirmation: true,
    free_cancellation: true,
    mobile_ticket: true,
    live_guide: true,
    category: { id: 4, name: 'Walking Tours', slug: 'walking-tours' },
    city: { id: 1, name: 'Copenhagen', slug: 'copenhagen' }
  },
  {
    id: 9,
    title: 'Copenhagen: Guided Boat Tour Through Beautiful Canals',
    slug: 'guided-boat-tour-through-canals-9',
    slug_id: 'guided-boat-tour-through-canals-9',
    short_description: 'Glide through historic canals of Copenhagen from Nyhavn to Christianshavn, under low bridges, with fascinating local stories.',
    description: 'Sit back and enjoy the best views of the Copenhagen Opera, Amalienborg Palace, and old maritime houses from the water.',
    main_image: 'http://127.0.0.1:8000/media/tours/boat_tour_our_website.png',
    duration_hours: '1.50',
    base_price: '49.00',
    before_discount_price: '65.00',
    before_discount_price_statue: 'active',
    difficulty_level: 'easy',
    meeting_point: 'Nyhavn 1, 1051 København',
    calculated_average_rating: 4.88,
    calculated_total_reviews: 64,
    is_featured: true,
    is_bestseller: false,
    instant_confirmation: true,
    free_cancellation: true,
    mobile_ticket: true,
    live_guide: true,
    category: { id: 4, name: 'Walking Tours', slug: 'walking-tours' },
    city: { id: 1, name: 'Copenhagen', slug: 'copenhagen' }
  },
  {
    id: 7,
    title: 'Copenhagen: City Highlights and Deer Park Bike Tour',
    slug: 'city-highlights-and-deer-park-bike-tour-7',
    slug_id: 'city-highlights-and-deer-park-bike-tour-7',
    short_description: 'Ride north through ancient beech forests to Dyrehaven deer park and the historic Hermitage Hunting Lodge.',
    description: 'A magical ride out of the city center into the UNESCO World Heritage Par Force hunting landscape populated by thousands of free-roaming deer.',
    main_image: 'http://127.0.0.1:8000/media/tours/Deer_picture_website_.png',
    duration_hours: '4.00',
    base_price: '99.00',
    before_discount_price: '119.00',
    before_discount_price_statue: 'active',
    difficulty_level: 'moderate',
    meeting_point: 'Borgergade 30, 1300 København',
    calculated_average_rating: 4.95,
    calculated_total_reviews: 52,
    is_featured: true,
    is_bestseller: false,
    instant_confirmation: true,
    free_cancellation: true,
    mobile_ticket: true,
    live_guide: true,
    category: { id: 7, name: 'Bike Tours', slug: 'bike-tours' },
    city: { id: 1, name: 'Copenhagen', slug: 'copenhagen' }
  },
  {
    id: 6,
    title: 'Copenhagen: Iconic Food by Bike (Pastry, Smørrebrød & Hot-Dog)',
    slug: 'iconic-food-by-bike-smorrebrod-6',
    slug_id: 'iconic-food-by-bike-smorrebrod-6',
    short_description: 'Taste traditional open-faced rye sandwiches (smørrebrød), organic Danish cheeses, gourmet hot dogs, and artisan pastries.',
    description: 'The ultimate Danish Hygge foodie adventure on two wheels. Stop at famous markets, historic bakeries, and organic food stalls.',
    main_image: 'http://127.0.0.1:8000/media/tours/Food_Tour_pic_our_website_.png',
    duration_hours: '3.50',
    base_price: '109.00',
    before_discount_price: '129.00',
    before_discount_price_statue: 'active',
    difficulty_level: 'easy',
    meeting_point: 'Torvehallerne Market, Frederiksborggade 21',
    calculated_average_rating: 4.97,
    calculated_total_reviews: 86,
    is_featured: true,
    is_bestseller: true,
    instant_confirmation: true,
    free_cancellation: true,
    mobile_ticket: true,
    live_guide: true,
    category: { id: 7, name: 'Bike Tours', slug: 'bike-tours' },
    city: { id: 1, name: 'Copenhagen', slug: 'copenhagen' }
  }
];

export const MOCK_BIKES: Bike[] = [
  {
    id: 5,
    title: 'City Bike',
    slug: 'child-bikes',
    image: 'http://127.0.0.1:8000/media/bikes/Sali_bike.png',
    price: '24.00',
    gear_info: '3 gears',
    top_speed_info: '20km/h',
    pickup_location: 'Borgergade 30, 1300 København',
    description: 'Explore Copenhagen in the most authentic way with our comfortable and stylish city bikes. Designed for a smooth and relaxed ride.',
    is_electric: false,
    is_unisex: true,
    is_helmet_recommended: true,
    addons: [
      { id: 14, price: '5.00', addon: { id: 1, title: 'Insurance', description: 'Complete bike damage protection' } }
    ]
  },
  {
    id: 6,
    title: 'Electric E-Bike',
    slug: 'electric-e-bike',
    image: 'http://127.0.0.1:8000/media/bikes/Sali_bike.png',
    price: '38.00',
    gear_info: '8 gears Shimano',
    top_speed_info: '25km/h Bosch Assist',
    pickup_location: 'Borgergade 30, 1300 København',
    description: 'Glide effortlessly across the city and bridges with powerful Bosch pedal assist and 75km range.',
    is_electric: true,
    is_unisex: true,
    is_helmet_recommended: true
  }
];

export const MOCK_SOUVENIRS: Souvenir[] = [
  {
    id: 15,
    title: 'Danish Royal Guard Wooden Souvenir',
    slug_id: 'danish-royal-guard-wooden-souvenir-15',
    image: 'http://127.0.0.1:8000/media/souvenirs/hfhfhfhf.png',
    price: '130.00',
    description: 'A decorative wooden souvenir featuring a Danish Royal Guard standing beside a traditional guardhouse at Amalienborg Palace.',
    stock: 10
  },
  {
    id: 16,
    title: 'Copenhagen Nyhavn Ceramic Miniature',
    slug_id: 'nyhavn-ceramic-miniature-16',
    image: 'http://127.0.0.1:8000/media/souvenirs/hfhfhfhf.png',
    price: '45.00',
    description: 'Hand-painted ceramic miniature of the iconic pastel-colored canal townhouses of Nyhavn.',
    stock: 25
  }
];

export const MOCK_FEATURE_SECTIONS: FeatureSection[] = [
  {
    id: 1,
    title: 'Popular tours',
    short_description: 'Travelers & Preferences.',
    description: 'Best places loved by all',
    banner: 'http://127.0.0.1:8000/media/feature_sections/tours-07.jpg',
    is_banner_showing: true,
    status: 'active',
    rank: 1,
    tours: MOCK_TOURS.slice(0, 3)
  }
];

export const MOCK_REVIEWS: Review[] = [
  {
    id: 35,
    name: 'Nuria Perez',
    address: 'Spain',
    image: 'http://127.0.0.1:8000/media/reviews/2_Walk_and_canal__tour_DTCcfPC.png',
    review: 'Hemos hecho un tour en bicicleta con Nur y ha sido una experiencia fantástica. Una gran opción para hacerte una idea de la ciudad en tres horas.',
    rating: 5,
    provider: 'Google',
    created_at: 'Verified Traveler'
  },
  {
    id: 36,
    name: 'Henrik Vang',
    address: 'Denmark',
    review: 'Fantastic guides with incredible knowledge of Copenhagen hidden alleys and royal secrets.',
    rating: 5,
    provider: 'TripAdvisor',
    created_at: 'Verified Traveler'
  }
];

export const MOCK_BLOGS: BlogPost[] = [
  {
    id: 4,
    title: 'Copenhagen Bike Rules for Tourists: Your 2026 Guide to Riding Like a Local',
    slug: 'copenhagen-bike-rules-for-tourists-your-2026-guide-to-riding-like-a-local',
    featured_image: 'http://127.0.0.1:8000/media/blog/Bike_in_CPH.png',
    author_name: 'Copenhagen Memories Team',
    created_at: 'Apr 10, 2026'
  }
];

export const MOCK_FAQS: FAQ[] = [
  {
    id: 1,
    qus_en: 'What types of tours do you offer in Copenhagen?',
    ans_en: 'We provide a diverse range of experiences, including Cultural Walking Tours of historic sites like Amalienborg Palace, Eco-friendly Bike Tours through the city’s famous cycling lanes, and Classic Canal Cruises.'
  },
  {
    id: 2,
    qus_en: 'What happens if it rains during a bike or walking tour?',
    ans_en: 'Tours run rain or shine! We provide complimentary high-visibility rain ponchos, or you can reschedule for free up to 24 hours in advance.'
  }
];

export const MOCK_HOME_DATA: HomePageData = {
  sliders: MOCK_SLIDERS,
  categories: MOCK_CATEGORIES,
  featured_tours: MOCK_TOURS,
  popular_tours: MOCK_TOURS,
  all_tours: MOCK_TOURS,
  feature_sections: MOCK_FEATURE_SECTIONS,
  bikes: MOCK_BIKES,
  souvenirs: MOCK_SOUVENIRS,
  customer_reviews: MOCK_REVIEWS,
  featured_blogs: MOCK_BLOGS,
  faqs: MOCK_FAQS
};
