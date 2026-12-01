import type {
  BookingAddons,
  CalicutSpot,
  FoodPlanOption,
  OriginHub,
  PriceBreakdown,
  StayOption,
  TripTypeId,
  VehicleOption,
} from './types';

interface CalculatePackageInput {
  tripType: TripTypeId;
  travelersCount: number;
  origin: OriginHub;
  days: number;
  nights: number;
  vehicle: VehicleOption;
  vehicleUnits: number;
  foodPlan: FoodPlanOption;
  stay: StayOption;
  selectedSpots: CalicutSpot[];
  addons: BookingAddons;
}

export function getRecommendedVehicle(
  vehicles: VehicleOption[],
  travelersCount: number,
  tripType: TripTypeId,
): VehicleOption {
  const available = vehicles.filter((v) => v.available);
  const pool = available.length > 0 ? available : vehicles;

  const exactFit = pool.find(
    (v) =>
      travelersCount >= v.minPax &&
      travelersCount <= v.maxPax &&
      v.idealFor.includes(tripType),
  );
  if (exactFit) return exactFit;

  const capacityFit = pool.find(
    (v) => travelersCount >= v.minPax && travelersCount <= v.maxPax,
  );
  if (capacityFit) return capacityFit;

  return pool[pool.length - 1];
}

export function getEffectiveVehicleUnits(
  vehicle: VehicleOption,
  travelersCount: number,
  requestedUnits: number,
): number {
  if (!vehicle.supportsMultiUnit) {
    return Math.max(1, Math.ceil(travelersCount / vehicle.maxPax));
  }
  const minRequired = Math.ceil(travelersCount / vehicle.maxPax);
  return Math.max(minRequired, Math.min(travelersCount, requestedUnits || minRequired));
}

export function calculatePackagePricing({
  tripType,
  travelersCount,
  origin,
  days,
  nights,
  vehicle,
  vehicleUnits,
  foodPlan,
  stay,
  selectedSpots,
  addons,
}: CalculatePackageInput): PriceBreakdown {
  const safePax = Math.max(1, travelersCount);
  const safeDays = Math.max(1, days);
  const safeNights = Math.max(0, nights);
  const safeUnits = getEffectiveVehicleUnits(vehicle, safePax, vehicleUnits);

  const roundTripKm = origin.distanceToCalicutKm * 2;
  const localSightseeingKm = safeDays * 85;

  const pickupDropCost = Math.round(roundTripKm * vehicle.ratePerKm * safeUnits);
  const localTravelCost = Math.round(
    (safeDays * vehicle.basePerDay + localSightseeingKm * vehicle.ratePerKm) * safeUnits,
  );

  const foodCost = Math.round(safePax * safeDays * foodPlan.pricePerPersonPerDay);

  const roomsCount =
    safeNights === 0 || stay.tier === 'daypass'
      ? 0
      : Math.max(1, Math.ceil(safePax / Math.max(1, stay.capacityPerRoom)));

  const stayCost =
    safeNights === 0 || stay.tier === 'daypass'
      ? 0
      : Math.round(roomsCount * safeNights * stay.pricePerRoomPerNight);

  const spotsPerPerson = selectedSpots.reduce(
    (sum, s) => sum + (s.entryFeePerPerson || 0),
    0,
  );
  const spotsCost = Math.round(safePax * spotsPerPerson);

  const addonsCost =
    (addons.tourGuide ? safeDays * 1200 : 0) +
    (addons.photography ? safeDays * 1800 : 0) +
    (addons.campfire && safeNights > 0 ? 1500 : 0);

  const subtotal =
    pickupDropCost + localTravelCost + foodCost + stayCost + spotsCost + addonsCost;

  let discountRate = 0;
  if (tripType === 'campus' && safePax >= 15) {
    discountRate = 0.08;
  } else if (safePax >= 10) {
    discountRate = 0.05;
  }

  const groupDiscount = Math.round(subtotal * discountRate);
  const totalCost = Math.max(0, subtotal - groupDiscount);
  const perPersonCost = Math.round(totalCost / safePax);

  return {
    roundTripKm,
    localSightseeingKm,
    pickupDropCost,
    localTravelCost,
    foodCost,
    roomsCount,
    stayCost,
    spotsCost,
    addonsCost,
    subtotal,
    groupDiscount,
    totalCost,
    perPersonCost,
  };
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

