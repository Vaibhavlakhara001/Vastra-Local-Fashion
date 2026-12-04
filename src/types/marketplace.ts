export type UserRole = 'customer' | 'seller' | 'admin';

export type AudienceType = 'Men' | 'Women' | 'Kids';

export type ClothingCategory =
  | 'Ethnic'
  | 'Casual'
  | 'Western'
  | 'Sports'
  | 'Swimwear'
  | 'Footwear'
  | 'Accessories';

export type OrderStatus =
  | 'Placed'
  | 'Confirmed'
  | 'Packed'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type ReservationStatus =
  | 'Pending Seller Confirmation'
  | 'Ready for Pickup'
  | 'Collected'
  | 'Cancelled';

export type PaymentMethod = 'COD' | 'UPI_DEMO' | 'CARD_DEMO' | 'NETBANKING_DEMO';

export interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  password: string; // Demo auth only (client-side sandbox)
  phone: string;
  role: UserRole;
  city: string;
  bio: string;
  avatarUrl?: string;
  preferredAudience?: AudienceType | 'All';
  preferredSize?: string;
  addresses: SavedAddress[];
  shopId?: string;
  isBlocked?: boolean;
  createdAt: string;
}

export interface Shop {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  logoUrl: string;
  bannerUrl: string;
  city: string;
  area: string;
  state: string;
  pincode: string;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  email: string;
  openingHours: string;
  categories: ClothingCategory[];
  audiences: AudienceType[];
  rating: number;
  reviewCount: number;
  onlineDeliveryAvailable: boolean;
  offlineVisitAvailable: boolean;
  verificationStatus: 'verified' | 'pending' | 'rejected';
  isFeatured: boolean;
  establishedYear: number;
  priceTier: 'Budget' | 'Mid-Range' | 'Premium';
  createdAt: string;
}

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  shopId: string;
  name: string;
  brand: string;
  audience: AudienceType;
  category: ClothingCategory;
  collection: string;
  originalPrice: number;
  price: number;
  sizes: string[];
  colors: ProductColor[];
  stockBySize: Record<string, number>;
  description: string;
  material: string;
  careInstructions: string;
  returnPolicy: string;
  images: string[];
  onlineDeliveryAvailable: boolean;
  storePickupAvailable: boolean;
  rating: number;
  reviewCount: number;
  isTrending?: boolean;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  isSeasonalOffer?: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface CartItem {
  id: string;
  productId: string;
  shopId: string;
  size: string;
  color: string;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  shopId: string;
  shopName: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  deliveryFee: number;
  total: number;
  deliveryOption: 'standard' | 'express_local';
  shippingAddress: SavedAddress;
  paymentMethod: PaymentMethod;
  paymentNote: string;
  isDemoPayment: boolean;
  status: OrderStatus;
  estimatedDelivery: string;
  createdAt: string;
  timeline: { label: string; time: string; done: boolean }[];
}

export interface Reservation {
  id: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  shopId: string;
  shopName: string;
  shopAddress: string;
  productId: string;
  productName: string;
  productImage: string;
  size: string;
  color: string;
  quantity: number;
  price: number;
  pickupDate: string;
  pickupSlot: string;
  notes?: string;
  status: ReservationStatus;
  createdAt: string;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  targetType: 'product' | 'shop';
  targetId: string;
  rating: number;
  title: string;
  comment: string;
  isReported?: boolean;
  reportReason?: string;
  createdAt: string;
}

export interface ProductReport {
  id: string;
  targetType: 'product' | 'review';
  targetId: string;
  targetLabel: string;
  reportedBy: string;
  reason: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAt: string;
}

export interface Coupon {
  code: string;
  description: string;
  discountPercent: number;
  maxDiscount: number;
  minOrder: number;
  isActive: boolean;
}

export interface BannerConfig {
  id: string;
  badge: string;
  headline: string;
  subtext: string;
  ctaLabel: string;
  ctaLink: string;
  imageUrl: string;
  isActive: boolean;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  city: string;
  subject: string;
  message: string;
  createdAt: string;
}
