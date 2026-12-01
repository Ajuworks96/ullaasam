export type Locale = 'en' | 'ml';

export interface BiText {
  en: string;
  ml: string;
}

export type TripTypeId = 'solo' | 'family' | 'friends' | 'campus' | 'corporate';

export type VehicleCategory =
  | 'bike'
  | 'car'
  | 'suv'
  | 'tempo'
  | 'minibus'
  | 'bus';

export type DietPreference = 'mixed' | 'non-veg' | 'veg' | 'jain';

export type StayTier = 'daypass' | 'hostel' | 'homestay' | 'hotel3' | 'resort' | 'camp';

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'driver_assigned'
  | 'picked_up'
  | 'exploring'
  | 'completed'
  | 'cancelled';

export interface TripTypeOption {
  id: TripTypeId;
  name: BiText;
  tagline: BiText;
  defaultPax: number;
  minPax: number;
  maxPax: number;
  recommendedVehicleCategories: VehicleCategory[];
  perkNote: BiText;
}

export interface OriginHub {
  id: string;
  name: BiText;
  district: BiText;
  distanceToCalicutKm: number;
  driveHours: string;
  popularPickupPoints: BiText[];
}

export interface VehicleOption {
  id: string;
  category: VehicleCategory;
  name: BiText;
  modelExample: string;
  minPax: number;
  maxPax: number;
  basePerDay: number;
  ratePerKm: number;
  ac: boolean;
  supportsMultiUnit: boolean;
  features: BiText[];
  idealFor: TripTypeId[];
  available: boolean;
}

export interface FoodPlanOption {
  id: string;
  name: BiText;
  subtitle: BiText;
  pricePerPersonPerDay: number;
  mealsIncluded: BiText[];
  highlights: BiText[];
  dietaryOptions: DietPreference[];
  idealFor: TripTypeId[];
  available: boolean;
}

export interface StayOption {
  id: string;
  tier: StayTier;
  name: BiText;
  area: BiText;
  pricePerRoomPerNight: number;
  capacityPerRoom: number;
  roomsAvailable: number;
  rating: number;
  amenities: BiText[];
  idealFor: TripTypeId[];
  available: boolean;
}

export interface CalicutSpot {
  id: string;
  name: BiText;
  area: BiText;
  zone: 'coast' | 'heritage' | 'hills' | 'food';
  durationHours: number;
  entryFeePerPerson: number;
  description: BiText;
  bestTime: BiText;
  image: string;
  active: boolean;
  tags: TripTypeId[];
}

export interface SignaturePackage {
  id: string;
  title: BiText;
  subtitle: BiText;
  badge: BiText;
  image: string;
  tripType: TripTypeId;
  travelersCount: number;
  days: number;
  nights: number;
  originId: string;
  vehicleId: string;
  vehicleUnits: number;
  foodPlanId: string;
  stayId: string;
  spotIds: string[];
}

export interface BookingAddons {
  tourGuide: boolean;
  photography: boolean;
  campfire: boolean;
  campusLetter: boolean;
  gstInvoice: boolean;
}

export interface PriceBreakdown {
  roundTripKm: number;
  localSightseeingKm: number;
  pickupDropCost: number;
  localTravelCost: number;
  foodCost: number;
  roomsCount: number;
  stayCost: number;
  spotsCost: number;
  addonsCost: number;
  subtotal: number;
  groupDiscount: number;
  totalCost: number;
  perPersonCost: number;
}

export interface AssignedDriver {
  name: string;
  phone: string;
  vehicleReg: string;
}

export interface Booking {
  id: string;
  createdAt: string;
  updatedAt: string;
  tripType: TripTypeId;
  travelersCount: number;
  originId: string;
  pickupPoint: string;
  dropPoint: string;
  startDate: string;
  pickupTime: string;
  days: number;
  nights: number;
  vehicleId: string;
  vehicleUnits: number;
  foodPlanId: string;
  dietPreference: DietPreference;
  stayId: string;
  roomsCount: number;
  spotIds: string[];
  addons: BookingAddons;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  organizationName: string;
  specialNotes: string;
  pricing: PriceBreakdown;
  status: BookingStatus;
  pickupOtp: string;
  assignedDriver?: AssignedDriver;
}

export interface UllaasamDatabase {
  vehicles: VehicleOption[];
  foodPlans: FoodPlanOption[];
  stays: StayOption[];
  spots: CalicutSpot[];
  bookings: Booking[];
}

export interface CatalogResponse {
  tripTypes: TripTypeOption[];
  origins: OriginHub[];
  vehicles: VehicleOption[];
  foodPlans: FoodPlanOption[];
  stays: StayOption[];
  spots: CalicutSpot[];
  signaturePackages: SignaturePackage[];
}

