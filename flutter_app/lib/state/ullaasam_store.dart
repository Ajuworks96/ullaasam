import 'dart:convert';
import 'dart:math';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../data/seed_data.dart';
import '../models/ullaasam_models.dart';
import '../services/pricing_engine.dart';

class PlannerDraft {
  TripTypeId tripType;
  int travelersCount;
  String originId;
  String pickupPoint;
  bool sameReturnDrop;
  String dropPoint;
  String startDate;
  String pickupTime;
  int days;
  int nights;
  String vehicleId;
  int vehicleUnits;
  String foodPlanId;
  DietPreference dietPreference;
  String stayId;
  List<String> spotIds;
  BookingAddons addons;

  PlannerDraft({
    required this.tripType,
    required this.travelersCount,
    required this.originId,
    required this.pickupPoint,
    required this.sameReturnDrop,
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
    required this.spotIds,
    required this.addons,
  });

  factory PlannerDraft.initial() {
    final dt = DateTime.now().add(const Duration(days: 3));
    final dateStr =
        '${dt.year}-${dt.month.toString().padLeft(2, '0')}-${dt.day.toString().padLeft(2, '0')}';
    return PlannerDraft(
      tripType: TripTypeId.family,
      travelersCount: 4,
      originId: 'ernakulam',
      pickupPoint: 'Ernakulam South / North Station',
      sameReturnDrop: true,
      dropPoint: 'Ernakulam South / North Station',
      startDate: dateStr,
      pickupTime: '06:00',
      days: 2,
      nights: 1,
      vehicleId: 'veh-suv',
      vehicleUnits: 1,
      foodPlanId: 'food-culinary',
      dietPreference: DietPreference.mixed,
      stayId: 'stay-homestay',
      spotIds: ['spot-beach', 'spot-beypore', 'spot-smstreet', 'spot-thusharagiri'],
      addons: const BookingAddons(),
    );
  }
}

class UllaasamStore extends ChangeNotifier {
  static const _kLocaleKey = 'ullaasam_locale';
  static const _kBookingsKey = 'ullaasam_bookings_v1';
  static const _kVehiclesKey = 'ullaasam_vehicles_v1';
  static const _kFoodKey = 'ullaasam_food_v1';
  static const _kStaysKey = 'ullaasam_stays_v1';
  static const _kSpotsKey = 'ullaasam_spots_v1';

  AppLocale _locale = AppLocale.en;
  int _activeTabIndex = 0;
  int _plannerStep = 0;
  String? _highlightedBookingId;

  List<VehicleOption> _vehicles = List.of(SeedData.vehicles);
  List<FoodPlanOption> _foodPlans = List.of(SeedData.foodPlans);
  List<StayOption> _stays = List.of(SeedData.stays);
  List<CalicutSpot> _spots = List.of(SeedData.spots);
  List<TripBooking> _bookings = List.of(SeedData.initialBookings);
  PlannerDraft _draft = PlannerDraft.initial();

  bool _initialized = false;

  AppLocale get locale => _locale;
  int get activeTabIndex => _activeTabIndex;
  int get plannerStep => _plannerStep;
  String? get highlightedBookingId => _highlightedBookingId;
  bool get initialized => _initialized;

  List<TripTypeOption> get tripTypes => SeedData.tripTypes;
  List<OriginHub> get origins => SeedData.keralaOrigins;
  List<SignaturePackage> get signaturePackages => SeedData.signaturePackages;
  List<VehicleOption> get vehicles => List.unmodifiable(_vehicles);
  List<FoodPlanOption> get foodPlans => List.unmodifiable(_foodPlans);
  List<StayOption> get stays => List.unmodifiable(_stays);
  List<CalicutSpot> get spots => List.unmodifiable(_spots);
  List<TripBooking> get bookings => List.unmodifiable(_bookings);
  PlannerDraft get draft => _draft;

  Future<void> init() async {
    if (_initialized) return;
    try {
      final prefs = await SharedPreferences.getInstance();
      final loc = prefs.getString(_kLocaleKey);
      if (loc == 'ml') _locale = AppLocale.ml;

      final vRaw = prefs.getString(_kVehiclesKey);
      if (vRaw != null) {
        _vehicles = (jsonDecode(vRaw) as List<dynamic>)
            .map((e) => VehicleOption.fromJson(e as Map<String, dynamic>))
            .toList();
      }
      final fRaw = prefs.getString(_kFoodKey);
      if (fRaw != null) {
        _foodPlans = (jsonDecode(fRaw) as List<dynamic>)
            .map((e) => FoodPlanOption.fromJson(e as Map<String, dynamic>))
            .toList();
      }
      final sRaw = prefs.getString(_kStaysKey);
      if (sRaw != null) {
        _stays = (jsonDecode(sRaw) as List<dynamic>)
            .map((e) => StayOption.fromJson(e as Map<String, dynamic>))
            .toList();
      }
      final spRaw = prefs.getString(_kSpotsKey);
      if (spRaw != null) {
        _spots = (jsonDecode(spRaw) as List<dynamic>)
            .map((e) => CalicutSpot.fromJson(e as Map<String, dynamic>))
            .toList();
      }
      final bRaw = prefs.getString(_kBookingsKey);
      if (bRaw != null) {
        _bookings = (jsonDecode(bRaw) as List<dynamic>)
            .map((e) => TripBooking.fromJson(e as Map<String, dynamic>))
            .toList();
      }
    } catch (_) {
      // Fallback safely to in-memory seed data if storage is unavailable
    }
    _initialized = true;
    notifyListeners();
  }

  Future<void> _persistCatalog() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(
        _kVehiclesKey,
        jsonEncode(_vehicles.map((e) => e.toJson()).toList()),
      );
      await prefs.setString(
        _kFoodKey,
        jsonEncode(_foodPlans.map((e) => e.toJson()).toList()),
      );
      await prefs.setString(
        _kStaysKey,
        jsonEncode(_stays.map((e) => e.toJson()).toList()),
      );
      await prefs.setString(
        _kSpotsKey,
        jsonEncode(_spots.map((e) => e.toJson()).toList()),
      );
    } catch (_) {}
  }

  Future<void> _persistBookings() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(
        _kBookingsKey,
        jsonEncode(_bookings.map((e) => e.toJson()).toList()),
      );
    } catch (_) {}
  }

  void setTab(int index) {
    _activeTabIndex = index;
    notifyListeners();
  }

  void setPlannerStep(int step) {
    _plannerStep = step.clamp(0, 3);
    notifyListeners();
  }

  Future<void> setLocale(AppLocale next) async {
    if (_locale == next) return;
    _locale = next;
    notifyListeners();
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_kLocaleKey, next.name);
    } catch (_) {}
  }

  OriginHub get selectedOrigin => origins.firstWhere(
        (o) => o.id == _draft.originId,
        orElse: () => origins.first,
      );

  VehicleOption get selectedVehicle => _vehicles.firstWhere(
        (v) => v.id == _draft.vehicleId,
        orElse: () => _vehicles.first,
      );

  FoodPlanOption get selectedFoodPlan => _foodPlans.firstWhere(
        (f) => f.id == _draft.foodPlanId,
        orElse: () => _foodPlans.first,
      );

  StayOption get selectedStay => _stays.firstWhere(
        (s) => s.id == _draft.stayId,
        orElse: () => _stays.first,
      );

  List<CalicutSpot> get selectedSpots =>
      _spots.where((s) => _draft.spotIds.contains(s.id)).toList();

  PriceBreakdown get draftPricing => PricingEngine.calculate(
        tripType: _draft.tripType,
        travelersCount: _draft.travelersCount,
        origin: selectedOrigin,
        days: _draft.days,
        nights: _draft.nights,
        vehicle: selectedVehicle,
        vehicleUnits: _draft.vehicleUnits,
        foodPlan: selectedFoodPlan,
        stay: selectedStay,
        selectedSpots: selectedSpots,
        addons: _draft.addons,
      );

  void launchCustomPlanner({
    required TripTypeId tripType,
    required String originId,
    required int pax,
    required int days,
    String? vehicleId,
  }) {
    final safePax = pax.clamp(1, 55);
    final safeDays = days.clamp(1, 7);
    final nights = max(0, safeDays - 1);
    final origin = origins.firstWhere(
      (o) => o.id == originId,
      orElse: () => origins.first,
    );
    final hub = origin.popularPickupPoints.isNotEmpty
        ? origin.popularPickupPoints.first.en
        : origin.name.en;
    final recVehicle = vehicleId != null
        ? _vehicles.firstWhere(
            (v) => v.id == vehicleId,
            orElse: () =>
                PricingEngine.getRecommendedVehicle(_vehicles, safePax, tripType),
          )
        : PricingEngine.getRecommendedVehicle(_vehicles, safePax, tripType);
    final recFood = _foodPlans.firstWhere(
      (f) => f.available && f.idealFor.contains(tripType),
      orElse: () => _foodPlans.first,
    );
    final recStay = nights == 0
        ? _stays.first
        : _stays.firstWhere(
            (s) => s.available && s.tier != StayTier.daypass && s.idealFor.contains(tripType),
            orElse: () => _stays[2],
          );

    _draft = PlannerDraft(
      tripType: tripType,
      travelersCount: safePax,
      originId: origin.id,
      pickupPoint: hub,
      sameReturnDrop: true,
      dropPoint: hub,
      startDate: _draft.startDate,
      pickupTime: _draft.pickupTime,
      days: safeDays,
      nights: nights,
      vehicleId: recVehicle.id,
      vehicleUnits:
          PricingEngine.getEffectiveVehicleUnits(recVehicle, safePax, 1),
      foodPlanId: recFood.id,
      dietPreference: DietPreference.mixed,
      stayId: recStay.id,
      spotIds: ['spot-beach', 'spot-beypore', 'spot-smstreet', 'spot-thusharagiri'],
      addons: BookingAddons(
        campusLetter: tripType == TripTypeId.campus,
        gstInvoice: tripType == TripTypeId.corporate,
      ),
    );
    _plannerStep = 0;
    _activeTabIndex = 1;
    notifyListeners();
  }

  void applySignaturePackage(SignaturePackage pkg) {
    final origin = origins.firstWhere(
      (o) => o.id == pkg.originId,
      orElse: () => origins.first,
    );
    final hub = origin.popularPickupPoints.isNotEmpty
        ? origin.popularPickupPoints.first.en
        : origin.name.en;
    _draft = PlannerDraft(
      tripType: pkg.tripType,
      travelersCount: pkg.travelersCount,
      originId: pkg.originId,
      pickupPoint: hub,
      sameReturnDrop: true,
      dropPoint: hub,
      startDate: _draft.startDate,
      pickupTime: '06:00',
      days: pkg.days,
      nights: pkg.nights,
      vehicleId: pkg.vehicleId,
      vehicleUnits: pkg.vehicleUnits,
      foodPlanId: pkg.foodPlanId,
      dietPreference: DietPreference.mixed,
      stayId: pkg.stayId,
      spotIds: List.of(pkg.spotIds),
      addons: BookingAddons(
        campusLetter: pkg.tripType == TripTypeId.campus,
        gstInvoice: pkg.tripType == TripTypeId.corporate,
      ),
    );
    _plannerStep = 0;
    _activeTabIndex = 1;
    notifyListeners();
  }

  void updateDraftTripType(TripTypeId id) {
    final meta = tripTypes.firstWhere((t) => t.id == id);
    _draft.tripType = id;
    _draft.travelersCount = meta.defaultPax;
    final recVeh =
        PricingEngine.getRecommendedVehicle(_vehicles, meta.defaultPax, id);
    _draft.vehicleId = recVeh.id;
    _draft.vehicleUnits =
        PricingEngine.getEffectiveVehicleUnits(recVeh, meta.defaultPax, 1);
    final recFood = _foodPlans.firstWhere(
      (f) => f.available && f.idealFor.contains(id),
      orElse: () => _foodPlans.first,
    );
    _draft.foodPlanId = recFood.id;
    if (_draft.nights > 0) {
      final recStay = _stays.firstWhere(
        (s) => s.available && s.tier != StayTier.daypass && s.idealFor.contains(id),
        orElse: () => _stays[2],
      );
      _draft.stayId = recStay.id;
    }
    _draft.addons = _draft.addons.copyWith(
      campusLetter: id == TripTypeId.campus,
      gstInvoice: id == TripTypeId.corporate,
    );
    notifyListeners();
  }

  void updateDraftPax(int nextPax) {
    final clamped = nextPax.clamp(1, 55);
    _draft.travelersCount = clamped;
    final veh = selectedVehicle;
    if (!veh.supportsMultiUnit && clamped > veh.maxPax) {
      final rec =
          PricingEngine.getRecommendedVehicle(_vehicles, clamped, _draft.tripType);
      _draft.vehicleId = rec.id;
      _draft.vehicleUnits = 1;
    } else if (veh.supportsMultiUnit) {
      _draft.vehicleUnits = (clamped / veh.maxPax).ceil();
    }
    notifyListeners();
  }

  void updateDraftDays(int nextDays) {
    final clamped = nextDays.clamp(1, 7);
    _draft.days = clamped;
    _draft.nights = max(0, clamped - 1);
    if (_draft.nights == 0) {
      _draft.stayId = 'stay-daypass';
    } else if (_draft.stayId == 'stay-daypass') {
      final recStay = _stays.firstWhere(
        (s) =>
            s.available &&
            s.tier != StayTier.daypass &&
            s.idealFor.contains(_draft.tripType),
        orElse: () => _stays[2],
      );
      _draft.stayId = recStay.id;
    }
    notifyListeners();
  }

  void updateDraftNights(int nextNights) {
    final clamped = nextNights.clamp(0, _draft.days);
    _draft.nights = clamped;
    if (clamped == 0) {
      _draft.stayId = 'stay-daypass';
    } else if (_draft.stayId == 'stay-daypass') {
      _draft.stayId = 'stay-homestay';
    }
    notifyListeners();
  }

  void updateDraftOrigin(String originId) {
    _draft.originId = originId;
    final origin = selectedOrigin;
    if (origin.popularPickupPoints.isNotEmpty) {
      final hub = origin.popularPickupPoints.first.en;
      _draft.pickupPoint = hub;
      if (_draft.sameReturnDrop) _draft.dropPoint = hub;
    }
    notifyListeners();
  }

  void updatePickupPoint(String val) {
    _draft.pickupPoint = val;
    if (_draft.sameReturnDrop) _draft.dropPoint = val;
    notifyListeners();
  }

  void toggleSameReturnDrop(bool same) {
    _draft.sameReturnDrop = same;
    if (same) _draft.dropPoint = _draft.pickupPoint;
    notifyListeners();
  }

  void updateDropPoint(String val) {
    _draft.dropPoint = val;
    notifyListeners();
  }

  void updateSchedule({String? startDate, String? pickupTime}) {
    if (startDate != null) _draft.startDate = startDate;
    if (pickupTime != null) _draft.pickupTime = pickupTime;
    notifyListeners();
  }

  void selectVehicle(String id) {
    _draft.vehicleId = id;
    final veh = _vehicles.firstWhere((v) => v.id == id);
    _draft.vehicleUnits =
        PricingEngine.getEffectiveVehicleUnits(veh, _draft.travelersCount, 1);
    notifyListeners();
  }

  void updateVehicleUnits(int units) {
    final veh = selectedVehicle;
    _draft.vehicleUnits =
        PricingEngine.getEffectiveVehicleUnits(veh, _draft.travelersCount, units);
    notifyListeners();
  }

  void selectFoodPlan(String id) {
    _draft.foodPlanId = id;
    notifyListeners();
  }

  void selectDiet(DietPreference diet) {
    _draft.dietPreference = diet;
    notifyListeners();
  }

  void selectStay(String id) {
    _draft.stayId = id;
    notifyListeners();
  }

  void toggleSpot(String id) {
    if (_draft.spotIds.contains(id)) {
      _draft.spotIds.remove(id);
    } else {
      _draft.spotIds.add(id);
    }
    notifyListeners();
  }

  void updateAddons(BookingAddons next) {
    _draft.addons = next;
    notifyListeners();
  }

  Future<TripBooking> confirmBooking({
    required String contactName,
    required String contactPhone,
    String contactEmail = '',
    String organizationName = '',
    String specialNotes = '',
  }) async {
    final pricing = draftPricing;
    final now = DateTime.now().toIso8601String();
    final nextNum = 1044 + _bookings.length;
    final otp = (1000 + Random().nextInt(9000)).toString();

    final booking = TripBooking(
      id: 'ULM-2026-$nextNum',
      createdAt: now,
      updatedAt: now,
      tripType: _draft.tripType,
      travelersCount: _draft.travelersCount,
      originId: _draft.originId,
      pickupPoint: _draft.pickupPoint.trim(),
      dropPoint: (_draft.sameReturnDrop ? _draft.pickupPoint : _draft.dropPoint)
          .trim(),
      startDate: _draft.startDate,
      pickupTime: _draft.pickupTime,
      days: _draft.days,
      nights: _draft.nights,
      vehicleId: _draft.vehicleId,
      vehicleUnits:
          PricingEngine.getEffectiveVehicleUnits(selectedVehicle, _draft.travelersCount, _draft.vehicleUnits),
      foodPlanId: _draft.foodPlanId,
      dietPreference: _draft.dietPreference,
      stayId: _draft.nights == 0 ? 'stay-daypass' : _draft.stayId,
      roomsCount: pricing.roomsCount,
      spotIds: List.of(_draft.spotIds),
      addons: _draft.addons,
      contactName: contactName.trim(),
      contactPhone: contactPhone.trim(),
      contactEmail: contactEmail.trim(),
      organizationName: organizationName.trim(),
      specialNotes: specialNotes.trim(),
      pricing: pricing,
      status: BookingStatus.confirmed,
      pickupOtp: otp,
    );

    _bookings = [booking, ..._bookings];
    _highlightedBookingId = booking.id;
    _activeTabIndex = 2; // Switch cleanly to My Trips pass tab
    notifyListeners();
    await _persistBookings();
    return booking;
  }

  Future<void> updateBookingStatus(String id, BookingStatus status) async {
    final now = DateTime.now().toIso8601String();
    _bookings = _bookings
        .map((b) => b.id == id ? b.copyWith(status: status, updatedAt: now) : b)
        .toList();
    notifyListeners();
    await _persistBookings();
  }

  Future<void> assignDriver(String id, AssignedDriver driver) async {
    final now = DateTime.now().toIso8601String();
    _bookings = _bookings.map((b) {
      if (b.id != id) return b;
      final nextStatus = b.status == BookingStatus.confirmed ||
              b.status == BookingStatus.pending
          ? BookingStatus.driverAssigned
          : b.status;
      return b.copyWith(
        assignedDriver: driver,
        status: nextStatus,
        updatedAt: now,
      );
    }).toList();
    notifyListeners();
    await _persistBookings();
  }

  // Operator Fleet / Stay / Food / Spot CRUD
  Future<void> toggleVehicleAvailability(String id) async {
    _vehicles = _vehicles
        .map((v) => v.id == id ? v.copyWith(available: !v.available) : v)
        .toList();
    notifyListeners();
    await _persistCatalog();
  }

  Future<void> bumpVehicleRate(String id, {int addDaily = 0, int addKm = 0}) async {
    _vehicles = _vehicles
        .map((v) => v.id == id
            ? v.copyWith(
                basePerDay: max(0, v.basePerDay + addDaily),
                ratePerKm: max(1, v.ratePerKm + addKm),
              )
            : v)
        .toList();
    notifyListeners();
    await _persistCatalog();
  }

  Future<void> addVehicle(VehicleOption vehicle) async {
    _vehicles = [..._vehicles, vehicle];
    notifyListeners();
    await _persistCatalog();
  }

  Future<void> toggleStayAvailability(String id) async {
    _stays = _stays
        .map((s) => s.id == id ? s.copyWith(available: !s.available) : s)
        .toList();
    notifyListeners();
    await _persistCatalog();
  }

  Future<void> bumpStayRate(String id, int delta) async {
    _stays = _stays
        .map((s) => s.id == id
            ? s.copyWith(pricePerRoomPerNight: max(0, s.pricePerRoomPerNight + delta))
            : s)
        .toList();
    notifyListeners();
    await _persistCatalog();
  }

  Future<void> addStay(StayOption stay) async {
    _stays = [..._stays, stay];
    notifyListeners();
    await _persistCatalog();
  }

  Future<void> toggleFoodAvailability(String id) async {
    _foodPlans = _foodPlans
        .map((f) => f.id == id ? f.copyWith(available: !f.available) : f)
        .toList();
    notifyListeners();
    await _persistCatalog();
  }

  Future<void> bumpFoodRate(String id, int delta) async {
    _foodPlans = _foodPlans
        .map((f) => f.id == id
            ? f.copyWith(pricePerPersonPerDay: max(0, f.pricePerPersonPerDay + delta))
            : f)
        .toList();
    notifyListeners();
    await _persistCatalog();
  }

  Future<void> toggleSpotActive(String id) async {
    _spots = _spots
        .map((s) => s.id == id ? s.copyWith(active: !s.active) : s)
        .toList();
    notifyListeners();
    await _persistCatalog();
  }

  Future<void> addSpot(CalicutSpot spot) async {
    _spots = [..._spots, spot];
    notifyListeners();
    await _persistCatalog();
  }

  void clearHighlightedBooking() {
    _highlightedBookingId = null;
    notifyListeners();
  }
}
