enum AppLocale { en, ml }

class BiText {
  final String en;
  final String ml;

  const BiText({required this.en, required this.ml});

  String pick(AppLocale locale) => locale == AppLocale.ml ? ml : en;

  Map<String, dynamic> toJson() => {'en': en, 'ml': ml};

  factory BiText.fromJson(Map<String, dynamic> json) {
    return BiText(
      en: json['en'] as String? ?? '',
      ml: json['ml'] as String? ?? (json['en'] as String? ?? ''),
    );
  }
}

enum TripTypeId { solo, family, friends, campus, corporate }

enum VehicleCategory { bike, car, suv, tempo, minibus, bus }

enum DietPreference { mixed, nonVeg, veg, jain }

enum StayTier { daypass, hostel, homestay, hotel3, resort, camp }

enum SpotZone { coast, heritage, hills, food }

enum BookingStatus {
  pending,
  confirmed,
  driverAssigned,
  pickedUp,
  exploring,
  completed,
  cancelled,
}

T _enumByName<T extends Enum>(List<T> values, String? name, T fallback) {
  if (name == null) return fallback;
  for (final value in values) {
    if (value.name == name) return value;
  }
  return fallback;
}

class TripTypeOption {
  final TripTypeId id;
  final BiText name;
  final BiText tagline;
  final int defaultPax;
  final int minPax;
  final int maxPax;
  final List<VehicleCategory> recommendedVehicleCategories;
  final BiText perkNote;

  const TripTypeOption({
    required this.id,
    required this.name,
    required this.tagline,
    required this.defaultPax,
    required this.minPax,
    required this.maxPax,
    required this.recommendedVehicleCategories,
    required this.perkNote,
  });
}

class OriginHub {
  final String id;
  final BiText name;
  final BiText district;
  final int distanceToCalicutKm;
  final String driveHours;
  final List<BiText> popularPickupPoints;

  const OriginHub({
    required this.id,
    required this.name,
    required this.district,
    required this.distanceToCalicutKm,
    required this.driveHours,
    required this.popularPickupPoints,
  });
}

class VehicleOption {
  final String id;
  final VehicleCategory category;
  final BiText name;
  final String modelExample;
  final int minPax;
  final int maxPax;
  final int basePerDay;
  final int ratePerKm;
  final bool ac;
  final bool supportsMultiUnit;
  final List<BiText> features;
  final List<TripTypeId> idealFor;
  final bool available;

  const VehicleOption({
    required this.id,
    required this.category,
    required this.name,
    required this.modelExample,
    required this.minPax,
    required this.maxPax,
    required this.basePerDay,
    required this.ratePerKm,
    required this.ac,
    required this.supportsMultiUnit,
    required this.features,
    required this.idealFor,
    required this.available,
  });

  VehicleOption copyWith({
    int? basePerDay,
    int? ratePerKm,
    int? maxPax,
    bool? available,
    bool? ac,
  }) {
    return VehicleOption(
      id: id,
      category: category,
      name: name,
      modelExample: modelExample,
      minPax: minPax,
      maxPax: maxPax ?? this.maxPax,
      basePerDay: basePerDay ?? this.basePerDay,
      ratePerKm: ratePerKm ?? this.ratePerKm,
      ac: ac ?? this.ac,
      supportsMultiUnit: supportsMultiUnit,
      features: features,
      idealFor: idealFor,
      available: available ?? this.available,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'category': category.name,
        'name': name.toJson(),
        'modelExample': modelExample,
        'minPax': minPax,
        'maxPax': maxPax,
        'basePerDay': basePerDay,
        'ratePerKm': ratePerKm,
        'ac': ac,
        'supportsMultiUnit': supportsMultiUnit,
        'features': features.map((f) => f.toJson()).toList(),
        'idealFor': idealFor.map((t) => t.name).toList(),
        'available': available,
      };

  factory VehicleOption.fromJson(Map<String, dynamic> json) {
    return VehicleOption(
      id: json['id'] as String,
      category: _enumByName(
        VehicleCategory.values,
        json['category'] as String?,
        VehicleCategory.car,
      ),
      name: BiText.fromJson(json['name'] as Map<String, dynamic>),
      modelExample: json['modelExample'] as String? ?? '',
      minPax: json['minPax'] as int? ?? 1,
      maxPax: json['maxPax'] as int? ?? 4,
      basePerDay: json['basePerDay'] as int? ?? 1500,
      ratePerKm: json['ratePerKm'] as int? ?? 12,
      ac: json['ac'] as bool? ?? true,
      supportsMultiUnit: json['supportsMultiUnit'] as bool? ?? false,
      features: (json['features'] as List<dynamic>? ?? [])
          .map((e) => BiText.fromJson(e as Map<String, dynamic>))
          .toList(),
      idealFor: (json['idealFor'] as List<dynamic>? ?? [])
          .map((e) => _enumByName(TripTypeId.values, e as String?, TripTypeId.family))
          .toList(),
      available: json['available'] as bool? ?? true,
    );
  }
}

class FoodPlanOption {
  final String id;
  final BiText name;
  final BiText subtitle;
  final int pricePerPersonPerDay;
  final List<BiText> mealsIncluded;
  final List<BiText> highlights;
  final List<DietPreference> dietaryOptions;
  final List<TripTypeId> idealFor;
  final bool available;

  const FoodPlanOption({
    required this.id,
    required this.name,
    required this.subtitle,
    required this.pricePerPersonPerDay,
    required this.mealsIncluded,
    required this.highlights,
    required this.dietaryOptions,
    required this.idealFor,
    required this.available,
  });

  FoodPlanOption copyWith({
    int? pricePerPersonPerDay,
    bool? available,
  }) {
    return FoodPlanOption(
      id: id,
      name: name,
      subtitle: subtitle,
      pricePerPersonPerDay: pricePerPersonPerDay ?? this.pricePerPersonPerDay,
      mealsIncluded: mealsIncluded,
      highlights: highlights,
      dietaryOptions: dietaryOptions,
      idealFor: idealFor,
      available: available ?? this.available,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name.toJson(),
        'subtitle': subtitle.toJson(),
        'pricePerPersonPerDay': pricePerPersonPerDay,
        'mealsIncluded': mealsIncluded.map((m) => m.toJson()).toList(),
        'highlights': highlights.map((h) => h.toJson()).toList(),
        'dietaryOptions': dietaryOptions.map((d) => d.name).toList(),
        'idealFor': idealFor.map((t) => t.name).toList(),
        'available': available,
      };

  factory FoodPlanOption.fromJson(Map<String, dynamic> json) {
    return FoodPlanOption(
      id: json['id'] as String,
      name: BiText.fromJson(json['name'] as Map<String, dynamic>),
      subtitle: BiText.fromJson(json['subtitle'] as Map<String, dynamic>),
      pricePerPersonPerDay: json['pricePerPersonPerDay'] as int? ?? 0,
      mealsIncluded: (json['mealsIncluded'] as List<dynamic>? ?? [])
          .map((e) => BiText.fromJson(e as Map<String, dynamic>))
          .toList(),
      highlights: (json['highlights'] as List<dynamic>? ?? [])
          .map((e) => BiText.fromJson(e as Map<String, dynamic>))
          .toList(),
      dietaryOptions: (json['dietaryOptions'] as List<dynamic>? ?? [])
          .map((e) => _enumByName(DietPreference.values, e as String?, DietPreference.mixed))
          .toList(),
      idealFor: (json['idealFor'] as List<dynamic>? ?? [])
          .map((e) => _enumByName(TripTypeId.values, e as String?, TripTypeId.family))
          .toList(),
      available: json['available'] as bool? ?? true,
    );
  }
}

class StayOption {
  final String id;
  final StayTier tier;
  final BiText name;
  final BiText area;
  final int pricePerRoomPerNight;
  final int capacityPerRoom;
  final int roomsAvailable;
  final double rating;
  final List<BiText> amenities;
  final List<TripTypeId> idealFor;
  final bool available;

  const StayOption({
    required this.id,
    required this.tier,
    required this.name,
    required this.area,
    required this.pricePerRoomPerNight,
    required this.capacityPerRoom,
    required this.roomsAvailable,
    required this.rating,
    required this.amenities,
    required this.idealFor,
    required this.available,
  });

  StayOption copyWith({
    int? pricePerRoomPerNight,
    int? roomsAvailable,
    bool? available,
  }) {
    return StayOption(
      id: id,
      tier: tier,
      name: name,
      area: area,
      pricePerRoomPerNight: pricePerRoomPerNight ?? this.pricePerRoomPerNight,
      capacityPerRoom: capacityPerRoom,
      roomsAvailable: roomsAvailable ?? this.roomsAvailable,
      rating: rating,
      amenities: amenities,
      idealFor: idealFor,
      available: available ?? this.available,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'tier': tier.name,
        'name': name.toJson(),
        'area': area.toJson(),
        'pricePerRoomPerNight': pricePerRoomPerNight,
        'capacityPerRoom': capacityPerRoom,
        'roomsAvailable': roomsAvailable,
        'rating': rating,
        'amenities': amenities.map((a) => a.toJson()).toList(),
        'idealFor': idealFor.map((t) => t.name).toList(),
        'available': available,
      };

  factory StayOption.fromJson(Map<String, dynamic> json) {
    return StayOption(
      id: json['id'] as String,
      tier: _enumByName(StayTier.values, json['tier'] as String?, StayTier.homestay),
      name: BiText.fromJson(json['name'] as Map<String, dynamic>),
      area: BiText.fromJson(json['area'] as Map<String, dynamic>),
      pricePerRoomPerNight: json['pricePerRoomPerNight'] as int? ?? 2000,
      capacityPerRoom: json['capacityPerRoom'] as int? ?? 2,
      roomsAvailable: json['roomsAvailable'] as int? ?? 5,
      rating: (json['rating'] as num? ?? 4.7).toDouble(),
      amenities: (json['amenities'] as List<dynamic>? ?? [])
          .map((e) => BiText.fromJson(e as Map<String, dynamic>))
          .toList(),
      idealFor: (json['idealFor'] as List<dynamic>? ?? [])
          .map((e) => _enumByName(TripTypeId.values, e as String?, TripTypeId.family))
          .toList(),
      available: json['available'] as bool? ?? true,
    );
  }
}

class CalicutSpot {
  final String id;
  final BiText name;
  final BiText area;
  final SpotZone zone;
  final double durationHours;
  final int entryFeePerPerson;
  final BiText description;
  final BiText bestTime;
  final String imageKey;
  final bool active;
  final List<TripTypeId> tags;

  const CalicutSpot({
    required this.id,
    required this.name,
    required this.area,
    required this.zone,
    required this.durationHours,
    required this.entryFeePerPerson,
    required this.description,
    required this.bestTime,
    required this.imageKey,
    required this.active,
    required this.tags,
  });

  CalicutSpot copyWith({
    int? entryFeePerPerson,
    bool? active,
  }) {
    return CalicutSpot(
      id: id,
      name: name,
      area: area,
      zone: zone,
      durationHours: durationHours,
      entryFeePerPerson: entryFeePerPerson ?? this.entryFeePerPerson,
      description: description,
      bestTime: bestTime,
      imageKey: imageKey,
      active: active ?? this.active,
      tags: tags,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name.toJson(),
        'area': area.toJson(),
        'zone': zone.name,
        'durationHours': durationHours,
        'entryFeePerPerson': entryFeePerPerson,
        'description': description.toJson(),
        'bestTime': bestTime.toJson(),
        'imageKey': imageKey,
        'active': active,
        'tags': tags.map((t) => t.name).toList(),
      };

  factory CalicutSpot.fromJson(Map<String, dynamic> json) {
    return CalicutSpot(
      id: json['id'] as String,
      name: BiText.fromJson(json['name'] as Map<String, dynamic>),
      area: BiText.fromJson(json['area'] as Map<String, dynamic>),
      zone: _enumByName(SpotZone.values, json['zone'] as String?, SpotZone.coast),
      durationHours: (json['durationHours'] as num? ?? 2).toDouble(),
      entryFeePerPerson: json['entryFeePerPerson'] as int? ?? 0,
      description: BiText.fromJson(json['description'] as Map<String, dynamic>),
      bestTime: BiText.fromJson(json['bestTime'] as Map<String, dynamic>),
      imageKey: json['imageKey'] as String? ?? 'assets/images/calicut-beach.jpg',
      active: json['active'] as bool? ?? true,
      tags: (json['tags'] as List<dynamic>? ?? [])
          .map((e) => _enumByName(TripTypeId.values, e as String?, TripTypeId.family))
          .toList(),
    );
  }
}

class SignaturePackage {
  final String id;
  final BiText title;
  final BiText subtitle;
  final BiText badge;
  final String imageKey;
  final TripTypeId tripType;
  final int travelersCount;
  final int days;
  final int nights;
  final String originId;
  final String vehicleId;
  final int vehicleUnits;
  final String foodPlanId;
  final String stayId;
  final List<String> spotIds;

  const SignaturePackage({
    required this.id,
    required this.title,
    required this.subtitle,
    required this.badge,
    required this.imageKey,
    required this.tripType,
    required this.travelersCount,
    required this.days,
    required this.nights,
    required this.originId,
    required this.vehicleId,
    required this.vehicleUnits,
    required this.foodPlanId,
    required this.stayId,
    required this.spotIds,
  });
}

class BookingAddons {
  final bool tourGuide;
  final bool photography;
  final bool campfire;
  final bool campusLetter;
  final bool gstInvoice;

  const BookingAddons({
    this.tourGuide = false,
    this.photography = false,
    this.campfire = false,
    this.campusLetter = false,
    this.gstInvoice = false,
  });

  BookingAddons copyWith({
    bool? tourGuide,
    bool? photography,
    bool? campfire,
    bool? campusLetter,
    bool? gstInvoice,
  }) {
    return BookingAddons(
      tourGuide: tourGuide ?? this.tourGuide,
      photography: photography ?? this.photography,
      campfire: campfire ?? this.campfire,
      campusLetter: campusLetter ?? this.campusLetter,
      gstInvoice: gstInvoice ?? this.gstInvoice,
    );
  }

  Map<String, dynamic> toJson() => {
        'tourGuide': tourGuide,
        'photography': photography,
        'campfire': campfire,
        'campusLetter': campusLetter,
        'gstInvoice': gstInvoice,
      };

  factory BookingAddons.fromJson(Map<String, dynamic> json) {
    return BookingAddons(
      tourGuide: json['tourGuide'] as bool? ?? false,
      photography: json['photography'] as bool? ?? false,
      campfire: json['campfire'] as bool? ?? false,
      campusLetter: json['campusLetter'] as bool? ?? false,
      gstInvoice: json['gstInvoice'] as bool? ?? false,
    );
  }
}

class PriceBreakdown {
  final int roundTripKm;
  final int localSightseeingKm;
  final int pickupDropCost;
  final int localTravelCost;
  final int foodCost;
  final int roomsCount;
  final int stayCost;
  final int spotsCost;
  final int addonsCost;
  final int subtotal;
  final int groupDiscount;
  final int totalCost;
  final int perPersonCost;

  const PriceBreakdown({
    required this.roundTripKm,
    required this.localSightseeingKm,
    required this.pickupDropCost,
    required this.localTravelCost,
    required this.foodCost,
    required this.roomsCount,
    required this.stayCost,
    required this.spotsCost,
    required this.addonsCost,
    required this.subtotal,
    required this.groupDiscount,
    required this.totalCost,
    required this.perPersonCost,
  });

  Map<String, dynamic> toJson() => {
        'roundTripKm': roundTripKm,
        'localSightseeingKm': localSightseeingKm,
        'pickupDropCost': pickupDropCost,
        'localTravelCost': localTravelCost,
        'foodCost': foodCost,
        'roomsCount': roomsCount,
        'stayCost': stayCost,
        'spotsCost': spotsCost,
        'addonsCost': addonsCost,
        'subtotal': subtotal,
        'groupDiscount': groupDiscount,
        'totalCost': totalCost,
        'perPersonCost': perPersonCost,
      };

  factory PriceBreakdown.fromJson(Map<String, dynamic> json) {
    return PriceBreakdown(
      roundTripKm: json['roundTripKm'] as int? ?? 0,
      localSightseeingKm: json['localSightseeingKm'] as int? ?? 0,
      pickupDropCost: json['pickupDropCost'] as int? ?? 0,
      localTravelCost: json['localTravelCost'] as int? ?? 0,
      foodCost: json['foodCost'] as int? ?? 0,
      roomsCount: json['roomsCount'] as int? ?? 0,
      stayCost: json['stayCost'] as int? ?? 0,
      spotsCost: json['spotsCost'] as int? ?? 0,
      addonsCost: json['addonsCost'] as int? ?? 0,
      subtotal: json['subtotal'] as int? ?? 0,
      groupDiscount: json['groupDiscount'] as int? ?? 0,
      totalCost: json['totalCost'] as int? ?? 0,
      perPersonCost: json['perPersonCost'] as int? ?? 0,
    );
  }
}

class AssignedDriver {
  final String name;
  final String phone;
  final String vehicleReg;

  const AssignedDriver({
    required this.name,
    required this.phone,
    required this.vehicleReg,
  });

  Map<String, dynamic> toJson() => {
        'name': name,
        'phone': phone,
        'vehicleReg': vehicleReg,
      };

  factory AssignedDriver.fromJson(Map<String, dynamic> json) {
    return AssignedDriver(
      name: json['name'] as String? ?? '',
      phone: json['phone'] as String? ?? '',
      vehicleReg: json['vehicleReg'] as String? ?? '',
    );
  }
}

class TripBooking {
  final String id;
  final String createdAt;
  final String updatedAt;
  final TripTypeId tripType;
  final int travelersCount;
  final String originId;
  final String pickupPoint;
  final String dropPoint;
  final String startDate;
  final String pickupTime;
  final int days;
  final int nights;
  final String vehicleId;
  final int vehicleUnits;
  final String foodPlanId;
  final DietPreference dietPreference;
  final String stayId;
  final int roomsCount;
  final List<String> spotIds;
  final BookingAddons addons;
  final String contactName;
  final String contactPhone;
  final String contactEmail;
  final String organizationName;
  final String specialNotes;
  final PriceBreakdown pricing;
  final BookingStatus status;
  final String pickupOtp;
  final AssignedDriver? assignedDriver;

  const TripBooking({
    required this.id,
    required this.createdAt,
    required this.updatedAt,
    required this.tripType,
    required this.travelersCount,
    required this.originId,
    required this.pickupPoint,
    required this.dropPoint,
    required this.startDate,
    required this.pickupTime,
    required this.days,
    required this.nights,
    required this.vehicleId,
    required this.vehicleUnits,
    required this.foodPlanId,
    required this.dietPreference,
    required this.stayId,
    required this.roomsCount,
    required this.spotIds,
    required this.addons,
    required this.contactName,
    required this.contactPhone,
    required this.contactEmail,
    required this.organizationName,
    required this.specialNotes,
    required this.pricing,
    required this.status,
    required this.pickupOtp,
    this.assignedDriver,
  });

  TripBooking copyWith({
    BookingStatus? status,
    AssignedDriver? assignedDriver,
    String? updatedAt,
  }) {
    return TripBooking(
      id: id,
      createdAt: createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      tripType: tripType,
      travelersCount: travelersCount,
      originId: originId,
      pickupPoint: pickupPoint,
      dropPoint: dropPoint,
      startDate: startDate,
      pickupTime: pickupTime,
      days: days,
      nights: nights,
      vehicleId: vehicleId,
      vehicleUnits: vehicleUnits,
      foodPlanId: foodPlanId,
      dietPreference: dietPreference,
      stayId: stayId,
      roomsCount: roomsCount,
      spotIds: spotIds,
      addons: addons,
      contactName: contactName,
      contactPhone: contactPhone,
      contactEmail: contactEmail,
      organizationName: organizationName,
      specialNotes: specialNotes,
      pricing: pricing,
      status: status ?? this.status,
      pickupOtp: pickupOtp,
      assignedDriver: assignedDriver ?? this.assignedDriver,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'createdAt': createdAt,
        'updatedAt': updatedAt,
        'tripType': tripType.name,
        'travelersCount': travelersCount,
        'originId': originId,
        'pickupPoint': pickupPoint,
        'dropPoint': dropPoint,
        'startDate': startDate,
        'pickupTime': pickupTime,
        'days': days,
        'nights': nights,
        'vehicleId': vehicleId,
        'vehicleUnits': vehicleUnits,
        'foodPlanId': foodPlanId,
        'dietPreference': dietPreference.name,
        'stayId': stayId,
        'roomsCount': roomsCount,
        'spotIds': spotIds,
        'addons': addons.toJson(),
        'contactName': contactName,
        'contactPhone': contactPhone,
        'contactEmail': contactEmail,
        'organizationName': organizationName,
        'specialNotes': specialNotes,
        'pricing': pricing.toJson(),
        'status': status.name,
        'pickupOtp': pickupOtp,
        if (assignedDriver != null) 'assignedDriver': assignedDriver!.toJson(),
      };

  factory TripBooking.fromJson(Map<String, dynamic> json) {
    return TripBooking(
      id: json['id'] as String,
      createdAt: json['createdAt'] as String? ?? '',
      updatedAt: json['updatedAt'] as String? ?? '',
      tripType: _enumByName(
        TripTypeId.values,
        json['tripType'] as String?,
        TripTypeId.family,
      ),
      travelersCount: json['travelersCount'] as int? ?? 1,
      originId: json['originId'] as String? ?? 'ernakulam',
      pickupPoint: json['pickupPoint'] as String? ?? '',
      dropPoint: json['dropPoint'] as String? ?? '',
      startDate: json['startDate'] as String? ?? '',
      pickupTime: json['pickupTime'] as String? ?? '06:00',
      days: json['days'] as int? ?? 2,
      nights: json['nights'] as int? ?? 1,
      vehicleId: json['vehicleId'] as String? ?? 'veh-suv',
      vehicleUnits: json['vehicleUnits'] as int? ?? 1,
      foodPlanId: json['foodPlanId'] as String? ?? 'food-culinary',
      dietPreference: _enumByName(
        DietPreference.values,
        json['dietPreference'] as String?,
        DietPreference.mixed,
      ),
      stayId: json['stayId'] as String? ?? 'stay-homestay',
      roomsCount: json['roomsCount'] as int? ?? 1,
      spotIds: (json['spotIds'] as List<dynamic>? ?? [])
          .map((e) => e as String)
          .toList(),
      addons: BookingAddons.fromJson(
        json['addons'] as Map<String, dynamic>? ?? {},
      ),
      contactName: json['contactName'] as String? ?? '',
      contactPhone: json['contactPhone'] as String? ?? '',
      contactEmail: json['contactEmail'] as String? ?? '',
      organizationName: json['organizationName'] as String? ?? '',
      specialNotes: json['specialNotes'] as String? ?? '',
      pricing: PriceBreakdown.fromJson(
        json['pricing'] as Map<String, dynamic>? ?? {},
      ),
      status: _enumByName(
        BookingStatus.values,
        json['status'] as String?,
        BookingStatus.confirmed,
      ),
      pickupOtp: json['pickupOtp'] as String? ?? '1234',
      assignedDriver: json['assignedDriver'] != null
          ? AssignedDriver.fromJson(
              json['assignedDriver'] as Map<String, dynamic>,
            )
          : null,
    );
  }
}
