export interface JewelleryCategory {
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  motif: 'gold' | 'diamond' | 'silver' | 'bridal' | 'necklace' | 'mangalsutra' | 'earrings' | 'bangles' | 'rings' | 'chains' | 'traditional' | 'daily';
}

export interface JewelleryProduct {
  id: string;
  name: string;
  categorySlug: string;
  secondaryCategories: string[];
  description: string;
  metalType: string;
  weight?: string;
  purity?: string;
  price?: string;
  available: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  images: string[];
  createdAt: string;
  updatedAt: string;
}

export interface HomepageBanner {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaLink: string;
  imageUrl: string;
  active: boolean;
  createdAt: string;
}

export interface GalleryItem {
  id: string;
  imageUrl: string;
  caption: string;
  tag: string;
  createdAt: string;
}

export interface CustomerTestimonial {
  id: string;
  customerName: string;
  location: string;
  occasion: string;
  quote: string;
  createdAt: string;
}

export interface AboutSections {
  shopHistory: string;
  founderIntro: string;
  brandPhilosophy: string;
  craftsmanship: string;
  customerRelationships: string;
}

export interface StoreInfo {
  brandName: string;
  marathiName: string;
  proprietorLine: string;
  tagline: string;
  announcementText: string;
  addressLine1: string;
  addressLine2: string;
  marathiAddress: string;
  phones: string[];
  whatsappNumber: string;
  email: string;
  instagramHandle: string;
  instagramUrl: string;
  businessHours: string;
  mapLat: number;
  mapLng: number;
  mapUrl?: string;
  storefrontImage: string;
  bannerImage: string;
  flyerImage: string;
  about: AboutSections;
}

export interface CustomerEnquiry {
  id: string;
  name: string;
  phone: string;
  email?: string;
  productId?: string;
  productName?: string;
  message: string;
  status: 'new' | 'contacted' | 'resolved';
  createdAt: string;
}

export interface PublicStoreState {
  categories: JewelleryCategory[];
  products: JewelleryProduct[];
  banners: HomepageBanner[];
  gallery: GalleryItem[];
  testimonials: CustomerTestimonial[];
  storeInfo: StoreInfo;
}

export interface GoogleReview {
  authorName: string;
  authorUri?: string;
  authorPhotoUri?: string;
  rating: number;
  text: string;
  relativePublishTimeDescription?: string;
  googleMapsUri?: string;
  flagContentUri?: string;
}

export interface GoogleReviewsResponse {
  available: boolean;
  reason?: 'no_key' | 'demo_key_restricted' | 'quota' | 'permission' | 'error' | 'not_found' | 'no_reviews';
  placeName?: string;
  rating?: number;
  userRatingCount?: number;
  googleMapsUri: string;
  reviewsUri?: string;
  writeAReviewUri?: string;
  location?: {
    latitude: number;
    longitude: number;
  };
  reviews: GoogleReview[];
}

export interface MetalRatesResponse {
  available: boolean;
  gold24kPer10g: number | null;
  gold24k995Per10g?: number | null;
  gold22kPer10g: number | null;
  gold18kPer10g: number | null;
  silverPer1kg: number | null;
  silverPer10g: number | null;
  updatedAt?: string;
  note?: string;
  source?: 'manual';
}

