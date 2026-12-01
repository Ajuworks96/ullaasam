import 'dart:math';
import '../models/ullaasam_models.dart';

class PricingEngine {
  static VehicleOption getRecommendedVehicle(
    List<VehicleOption> vehicles,
    int travelersCount,
    TripTypeId tripType,
  ) {
    final active = vehicles.where((v) => v.available).toList();
    final pool = active.isNotEmpty ? active : vehicles;

    for (final v in pool) {
      if (travelersCount >= v.minPax &&
          travelersCount <= v.maxPax &&
          v.idealFor.contains(tripType)) {
        return v;
      }
    }
    for (final v in pool) {
      if (travelersCount >= v.minPax && travelersCount <= v.maxPax) {
        return v;
      }
    }
    return pool.last;
  }

  static int getEffectiveVehicleUnits(
    VehicleOption vehicle,
    int travelersCount,
    int requestedUnits,
  ) {
    final safePax = max(1, travelersCount);
    final minRequired = (safePax / max(1, vehicle.maxPax)).ceil();
    if (!vehicle.supportsMultiUnit) {
      return max(1, minRequired);
    }
    final requested = requestedUnits < 1 ? minRequired : requestedUnits;
    return max(minRequired, min(safePax, requested));
  }

  static PriceBreakdown calculate({
    required TripTypeId tripType,
    required int travelersCount,
    required OriginHub origin,
    required int days,
    required int nights,
    required VehicleOption vehicle,
    required int vehicleUnits,
    required FoodPlanOption foodPlan,
    required StayOption stay,
    required List<CalicutSpot> selectedSpots,
    required BookingAddons addons,
  }) {
    final safePax = max(1, travelersCount);
    final safeDays = max(1, days);
    final safeNights = max(0, nights);
    final safeUnits = getEffectiveVehicleUnits(vehicle, safePax, vehicleUnits);

    final roundTripKm = origin.distanceToCalicutKm * 2;
    final localSightseeingKm = safeDays * 85;

    final pickupDropCost = roundTripKm * vehicle.ratePerKm * safeUnits;
    final localTravelCost =
        (safeDays * vehicle.basePerDay + localSightseeingKm * vehicle.ratePerKm) *
            safeUnits;

    final foodCost = safePax * safeDays * foodPlan.pricePerPersonPerDay;

    final roomsCount = (safeNights == 0 || stay.tier == StayTier.daypass)
        ? 0
        : max(1, (safePax / max(1, stay.capacityPerRoom)).ceil());

    final stayCost = (safeNights == 0 || stay.tier == StayTier.daypass)
        ? 0
        : roomsCount * safeNights * stay.pricePerRoomPerNight;

    final spotsEntryPerPax = selectedSpots.fold<int>(
      0,
      (sum, spot) => sum + spot.entryFeePerPerson,
    );
    final spotsCost = safePax * spotsEntryPerPax;

    final addonsCost =
        (addons.tourGuide ? safeDays * 1200 : 0) +
        (addons.photography ? safeDays * 1800 : 0) +
        (addons.campfire && safeNights > 0 ? 1500 : 0);

    final subtotal = pickupDropCost +
        localTravelCost +
        foodCost +
        stayCost +
        spotsCost +
        addonsCost;

    double discountRate = 0;
    if (tripType == TripTypeId.campus && safePax >= 15) {
      discountRate = 0.08;
    } else if (safePax >= 10) {
      discountRate = 0.05;
    }

    final groupDiscount = (subtotal * discountRate).round();
    final totalCost = max(0, subtotal - groupDiscount);
    final perPersonCost = (totalCost / safePax).round();

    return PriceBreakdown(
      roundTripKm: roundTripKm,
      localSightseeingKm: localSightseeingKm,
      pickupDropCost: pickupDropCost,
      localTravelCost: localTravelCost,
      foodCost: foodCost,
      roomsCount: roomsCount,
      stayCost: stayCost,
      spotsCost: spotsCost,
      addonsCost: addonsCost,
      subtotal: subtotal,
      groupDiscount: groupDiscount,
      totalCost: totalCost,
      perPersonCost: perPersonCost,
    );
  }

  static String formatInr(int amount) {
    final negative = amount < 0;
    final s = amount.abs().toString();
    if (s.length <= 3) return '${negative ? '-' : ''}₹$s';
    final lastThree = s.substring(s.length - 3);
    final rest = s.substring(0, s.length - 3);
    final buf = StringBuffer();
    for (int i = 0; i < rest.length; i++) {
      final idxFromEnd = rest.length - i;
      buf.write(rest[i]);
      if (idxFromEnd > 1 && idxFromEnd % 2 == 1) {
        buf.write(',');
      }
    }
    return '${negative ? '-' : ''}₹$buf,$lastThree';
  }
}
