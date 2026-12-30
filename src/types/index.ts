export type FuelType = 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid';
export type TransmissionType = 'Automatic' | 'Manual' | 'Dual-Clutch' | 'Single-Speed EV';
export type StockStatus = 'Available' | 'Limited' | 'Reserved' | 'On Order';

export interface VehicleColor {
  name: string;
  hex: string;
  priceDelta?: number;
  image?: string;
}

export interface VehicleFeatureGroup {
  category: string;
  items: string[];
}

export interface Vehicle {
  id: string;
  slug: string;
  brand: string;
  model: string;
  variant: string;
  year: number;
  priceInr: number;
  bodyType: string;
  fuelType: FuelType;
  transmission: TransmissionType;
  mileage: string;
  engine: string;
  power: string;
  torque: string;
  acceleration: string;
  topSpeed: string;
  drivetrain: string;
  seating: number;
  groundClearance: string;
  bootSpace: string;
  safetyRating: string;
  heroImage: string;
  gallery: string[];
  colors: VehicleColor[];
  features: VehicleFeatureGroup[];
  highlights: string[];
  description: string;
  badge?: string;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isDemo: boolean;
  stockStatus: StockStatus;
  location: string;
}

export interface VehicleFiltersState {
  search: string;
  brand: string;
  fuelType: string;
  transmission: string;
  year: string;
  priceRange: string;
  sortBy: 'featured' | 'price-asc' | 'price-desc' | 'year-desc';
}

export interface ShowroomOffer {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  code: string;
  discountLabel: string;
  validUntil: string;
  applicableBrands: string[];
  image: string;
  terms: string;
  isActive: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  city: string;
  vehicle: string;
  rating: number;
  quote: string;
  date: string;
}

export interface ShowroomLocation {
  id: string;
  city: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
  coordinates: string;
  services: string[];
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  preferredBrand: string;
  avatarUrl?: string;
  createdAt?: string;
}

export interface TestDriveBooking {
  id?: string;
  userId?: string;
  vehicleId: string;
  vehicleName: string;
  fullName: string;
  email: string;
  phone: string;
  showroomLocation: string;
  preferredDate: string;
  preferredTime: string;
  selectedColor?: string;
  notes?: string;
  status?: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
  createdAt?: string;
}

export interface EnquiryRecord {
  id?: string;
  userId?: string;
  vehicleId?: string;
  vehicleName?: string;
  enquiryType: 'Vehicle' | 'Offer' | 'Finance' | 'Service' | 'General';
  fullName: string;
  email: string;
  phone: string;
  city?: string;
  message: string;
  offerCode?: string;
  status?: 'Received' | 'In Review' | 'Responded' | 'Closed';
  createdAt?: string;
}

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
}

export interface SiteSettings {
  cinematicEnabled: boolean;
  cinematicDefault: boolean;
  heroHeadline: string;
  accentColor: string;
  updatedAt?: string;
}
