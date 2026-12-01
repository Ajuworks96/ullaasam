import 'package:flutter/material.dart';
import '../l10n/app_strings.dart';
import '../models/ullaasam_models.dart';
import '../services/pricing_engine.dart';
import '../state/ullaasam_store.dart';
import '../widgets/ullaasam_widgets.dart';

class AdminScreen extends StatefulWidget {
  final UllaasamStore store;

  const AdminScreen({super.key, required this.store});

  @override
  State<AdminScreen> createState() => _AdminScreenState();
}

class _AdminScreenState extends State<AdminScreen> {
  int _tabIndex = 0;

  @override
  Widget build(BuildContext context) {
    final store = widget.store;
    final locale = store.locale;

    final active =
        store.bookings.where((b) => b.status != BookingStatus.cancelled);
    final travelers = active.fold<int>(0, (sum, b) => sum + b.travelersCount);
    final revenue =
        active.fold<int>(0, (sum, b) => sum + b.pricing.totalCost);

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text(
          AppStrings.tr('adminTitle', locale),
          style: const TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w700,
            color: UllaasamColors.ink,
          ),
        ),
        const SizedBox(height: 14),

        // Minimal 3-Metric Row
        Row(
          children: [
            Expanded(
              child: _metricTile(
                locale == AppLocale.ml ? 'ബുക്കിംഗുകൾ' : 'Bookings',
                '${store.bookings.length}',
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: _metricTile(
                locale == AppLocale.ml ? 'അതിഥികൾ' : 'Guests',
                '$travelers',
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: _metricTile(
                locale == AppLocale.ml ? 'വരുമാനം' : 'Revenue',
                PricingEngine.formatInr(revenue),
                highlight: true,
              ),
            ),
          ],
        ),
        const SizedBox(height: 16),

        // Clean Segmented Chips
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: [
              _subTab(0, AppStrings.tr('tabBookings', locale)),
              _subTab(1, AppStrings.tr('tabFleet', locale)),
              _subTab(2, AppStrings.tr('tabStaysFood', locale)),
              _subTab(3, AppStrings.tr('tabSpots', locale)),
            ],
          ),
        ),
        const SizedBox(height: 14),

        if (_tabIndex == 0) _bookingsList(context, store, locale),
        if (_tabIndex == 1) _fleetList(context, store, locale),
        if (_tabIndex == 2) _staysFoodList(context, store, locale),
        if (_tabIndex == 3) _spotsList(context, store, locale),
      ],
    );
  }

  Widget _metricTile(String label, String value, {bool highlight = false}) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: UllaasamColors.surface,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: UllaasamColors.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: const TextStyle(fontSize: 11, color: UllaasamColors.muted),
          ),
          const SizedBox(height: 4),
          Text(
            value,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: TextStyle(
              fontSize: 15,
              fontWeight: FontWeight.w700,
              color: highlight ? UllaasamColors.teal : UllaasamColors.ink,
            ),
          ),
        ],
      ),
    );
  }

  Widget _subTab(int idx, String label) {
    final active = _tabIndex == idx;
    return Padding(
      padding: const EdgeInsets.only(right: 6),
      child: ChoiceChip(
        label: Text(label),
        selected: active,
        showCheckmark: false,
        selectedColor: UllaasamColors.teal,
        backgroundColor: UllaasamColors.surface,
        labelStyle: TextStyle(
          fontSize: 12,
          fontWeight: FontWeight.w600,
          color: active ? Colors.white : UllaasamColors.muted,
        ),
        side: BorderSide(
          color: active ? UllaasamColors.teal : UllaasamColors.border,
        ),
        onSelected: (_) => setState(() => _tabIndex = idx),
      ),
    );
  }

  Widget _bookingsList(
    BuildContext context,
    UllaasamStore store,
    AppLocale locale,
  ) {
    return Column(
      children: store.bookings.map((b) {
        return Container(
          margin: const EdgeInsets.only(bottom: 10),
          padding: const EdgeInsets.all(15),
          decoration: BoxDecoration(
            color: UllaasamColors.surface,
            borderRadius: BorderRadius.circular(18),
            border: Border.all(color: UllaasamColors.border),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          '${b.id} · OTP ${b.pickupOtp}',
                          style: const TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w700,
                            color: UllaasamColors.gold,
                          ),
                        ),
                        Text(
                          '${b.contactName} · ${b.travelersCount} pax · ${PricingEngine.formatInr(b.pricing.totalCost)}',
                          style: const TextStyle(
                            fontSize: 13.5,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        Text(
                          '${b.pickupPoint} · ${b.startDate}',
                          style: const TextStyle(
                            fontSize: 11.5,
                            color: UllaasamColors.muted,
                          ),
                        ),
                      ],
                    ),
                  ),
                  BookingStatusBadge(status: b.status, locale: locale),
                ],
              ),
              const SizedBox(height: 10),
              Wrap(
                spacing: 6,
                runSpacing: 6,
                children: [
                  OutlinedButton(
                    onPressed: () =>
                        _openAssignDriverDialog(context, store, b, locale),
                    style: OutlinedButton.styleFrom(
                      foregroundColor: UllaasamColors.teal,
                      side: const BorderSide(color: UllaasamColors.teal),
                      padding: const EdgeInsets.symmetric(
                        horizontal: 10,
                        vertical: 4,
                      ),
                    ),
                    child: Text(
                      locale == AppLocale.ml ? 'ഡ്രൈവർ' : 'Assign Driver',
                      style: const TextStyle(
                        fontSize: 11.5,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                  ...[
                    BookingStatus.confirmed,
                    BookingStatus.pickedUp,
                    BookingStatus.completed,
                  ].map(
                    (st) => ChoiceChip(
                      label: Text(AppStrings.statusLabel(st, locale)),
                      selected: b.status == st,
                      showCheckmark: false,
                      selectedColor: UllaasamColors.teal,
                      backgroundColor: UllaasamColors.cream,
                      labelStyle: TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w600,
                        color: b.status == st
                            ? Colors.white
                            : UllaasamColors.muted,
                      ),
                      onSelected: (_) => store.updateBookingStatus(b.id, st),
                    ),
                  ),
                ],
              ),
            ],
          ),
        );
      }).toList(),
    );
  }

  Widget _fleetList(
    BuildContext context,
    UllaasamStore store,
    AppLocale locale,
  ) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        OutlinedButton.icon(
          onPressed: () => _openAddVehicleDialog(context, store),
          icon: const Icon(Icons.add, size: 17),
          label: Text(
            locale == AppLocale.ml ? 'വാഹനം ചേർക്കുക' : 'Add Vehicle',
          ),
        ),
        const SizedBox(height: 10),
        ...store.vehicles.map(
          (v) => Container(
            margin: const EdgeInsets.only(bottom: 8),
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: UllaasamColors.surface,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: UllaasamColors.border),
            ),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        v.name.pick(locale),
                        style: const TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      Text(
                        '${PricingEngine.formatInr(v.basePerDay)}/day · ${PricingEngine.formatInr(v.ratePerKm)}/km',
                        style: const TextStyle(
                          fontSize: 11.5,
                          color: UllaasamColors.muted,
                        ),
                      ),
                    ],
                  ),
                ),
                TextButton(
                  onPressed: () => store.bumpVehicleRate(v.id, addDaily: 100),
                  child: const Text('+₹100'),
                ),
                Switch(
                  value: v.available,
                  activeColor: UllaasamColors.teal,
                  onChanged: (_) => store.toggleVehicleAvailability(v.id),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }

  Widget _staysFoodList(
    BuildContext context,
    UllaasamStore store,
    AppLocale locale,
  ) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        OutlinedButton.icon(
          onPressed: () => _openAddStayDialog(context, store),
          icon: const Icon(Icons.add, size: 17),
          label: Text(locale == AppLocale.ml ? 'താമസം ചേർക്കുക' : 'Add Stay'),
        ),
        const SizedBox(height: 10),
        ...store.stays.map(
          (s) => Container(
            margin: const EdgeInsets.only(bottom: 8),
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: UllaasamColors.surface,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: UllaasamColors.border),
            ),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        s.name.pick(locale),
                        style: const TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      Text(
                        '${PricingEngine.formatInr(s.pricePerRoomPerNight)}/night · ${s.roomsAvailable} rooms',
                        style: const TextStyle(
                          fontSize: 11.5,
                          color: UllaasamColors.muted,
                        ),
                      ),
                    ],
                  ),
                ),
                TextButton(
                  onPressed: () => store.bumpStayRate(s.id, 200),
                  child: const Text('+₹200'),
                ),
                Switch(
                  value: s.available,
                  activeColor: UllaasamColors.teal,
                  onChanged: (_) => store.toggleStayAvailability(s.id),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 10),
        ...store.foodPlans.map(
          (f) => Container(
            margin: const EdgeInsets.only(bottom: 8),
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: UllaasamColors.surface,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: UllaasamColors.border),
            ),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        f.name.pick(locale),
                        style: const TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      Text(
                        '${PricingEngine.formatInr(f.pricePerPersonPerDay)} / pax / day',
                        style: const TextStyle(
                          fontSize: 11.5,
                          color: UllaasamColors.muted,
                        ),
                      ),
                    ],
                  ),
                ),
                Switch(
                  value: f.available,
                  activeColor: UllaasamColors.teal,
                  onChanged: (_) => store.toggleFoodAvailability(f.id),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }

  Widget _spotsList(
    BuildContext context,
    UllaasamStore store,
    AppLocale locale,
  ) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        OutlinedButton.icon(
          onPressed: () => _openAddSpotDialog(context, store),
          icon: const Icon(Icons.add, size: 17),
          label: Text(locale == AppLocale.ml ? 'സ്പോട്ട് ചേർക്കുക' : 'Add Spot'),
        ),
        const SizedBox(height: 10),
        ...store.spots.map(
          (sp) => Container(
            margin: const EdgeInsets.only(bottom: 8),
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: UllaasamColors.surface,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: UllaasamColors.border),
            ),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        sp.name.pick(locale),
                        style: const TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      Text(
                        '${sp.area.pick(locale)} · ${sp.entryFeePerPerson == 0 ? 'Free' : PricingEngine.formatInr(sp.entryFeePerPerson)}',
                        style: const TextStyle(
                          fontSize: 11.5,
                          color: UllaasamColors.muted,
                        ),
                      ),
                    ],
                  ),
                ),
                Switch(
                  value: sp.active,
                  activeColor: UllaasamColors.teal,
                  onChanged: (_) => store.toggleSpotActive(sp.id),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }

  Future<void> _openAssignDriverDialog(
    BuildContext context,
    UllaasamStore store,
    TripBooking booking,
    AppLocale locale,
  ) async {
    final nameCtrl =
        TextEditingController(text: booking.assignedDriver?.name ?? '');
    final phoneCtrl =
        TextEditingController(text: booking.assignedDriver?.phone ?? '');
    final regCtrl = TextEditingController(
      text: booking.assignedDriver?.vehicleReg ?? 'KL-11-UL-2026',
    );

    await showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(
          locale == AppLocale.ml ? 'ഡ്രൈവറെ നിശ്ചയിക്കുക' : 'Assign Driver',
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: nameCtrl,
              decoration: const InputDecoration(labelText: 'Driver Name'),
            ),
            TextField(
              controller: phoneCtrl,
              decoration: const InputDecoration(labelText: 'Driver Phone'),
            ),
            TextField(
              controller: regCtrl,
              decoration: const InputDecoration(labelText: 'Vehicle Reg'),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              if (nameCtrl.text.trim().isNotEmpty &&
                  phoneCtrl.text.trim().isNotEmpty) {
                store.assignDriver(
                  booking.id,
                  AssignedDriver(
                    name: nameCtrl.text.trim(),
                    phone: phoneCtrl.text.trim(),
                    vehicleReg: regCtrl.text.trim(),
                  ),
                );
              }
              Navigator.pop(ctx);
            },
            child: const Text('Save'),
          ),
        ],
      ),
    );
  }

  Future<void> _openAddVehicleDialog(
    BuildContext context,
    UllaasamStore store,
  ) async {
    VehicleCategory cat = VehicleCategory.suv;
    final nameCtrl = TextEditingController();
    final modelCtrl = TextEditingController();
    final paxCtrl = TextEditingController(text: '7');
    final rateCtrl = TextEditingController(text: '2800');

    await showDialog<void>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) => AlertDialog(
          title: const Text('Add Vehicle'),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                DropdownButtonFormField<VehicleCategory>(
                  value: cat,
                  items: VehicleCategory.values
                      .map((c) => DropdownMenuItem(value: c, child: Text(c.name)))
                      .toList(),
                  onChanged: (v) {
                    if (v != null) setDialogState(() => cat = v);
                  },
                ),
                TextField(
                  controller: nameCtrl,
                  decoration: const InputDecoration(labelText: 'Vehicle Name'),
                ),
                TextField(
                  controller: modelCtrl,
                  decoration: const InputDecoration(labelText: 'Model'),
                ),
                TextField(
                  controller: paxCtrl,
                  keyboardType: TextInputType.number,
                  decoration: const InputDecoration(labelText: 'Max Pax'),
                ),
                TextField(
                  controller: rateCtrl,
                  keyboardType: TextInputType.number,
                  decoration: const InputDecoration(labelText: 'Rate/Day ₹'),
                ),
              ],
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(ctx),
              child: const Text('Cancel'),
            ),
            ElevatedButton(
              onPressed: () {
                if (nameCtrl.text.trim().isNotEmpty) {
                  final name = nameCtrl.text.trim();
                  store.addVehicle(
                    VehicleOption(
                      id: 'veh-${DateTime.now().millisecondsSinceEpoch}',
                      category: cat,
                      name: BiText(en: name, ml: name),
                      modelExample: modelCtrl.text.trim(),
                      minPax: 1,
                      maxPax: int.tryParse(paxCtrl.text) ?? 4,
                      basePerDay: int.tryParse(rateCtrl.text) ?? 2500,
                      ratePerKm: 16,
                      ac: cat != VehicleCategory.bike,
                      supportsMultiUnit: cat == VehicleCategory.bike,
                      features: const [
                        BiText(
                          en: 'Ullaasam Fleet',
                          ml: 'ഉല്ലാസം വാഹനം',
                        ),
                      ],
                      idealFor: const [TripTypeId.family, TripTypeId.friends],
                      available: true,
                    ),
                  );
                }
                Navigator.pop(ctx);
              },
              child: const Text('Add'),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _openAddStayDialog(
    BuildContext context,
    UllaasamStore store,
  ) async {
    final nameCtrl = TextEditingController();
    final areaCtrl = TextEditingController(text: 'Kozhikode');
    final rateCtrl = TextEditingController(text: '2600');

    await showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Add Stay'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: nameCtrl,
              decoration: const InputDecoration(labelText: 'Property Name'),
            ),
            TextField(
              controller: areaCtrl,
              decoration: const InputDecoration(labelText: 'Area'),
            ),
            TextField(
              controller: rateCtrl,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(labelText: 'Rate/Night ₹'),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              if (nameCtrl.text.trim().isNotEmpty) {
                final name = nameCtrl.text.trim();
                final area = areaCtrl.text.trim();
                store.addStay(
                  StayOption(
                    id: 'stay-${DateTime.now().millisecondsSinceEpoch}',
                    tier: StayTier.homestay,
                    name: BiText(en: name, ml: name),
                    area: BiText(en: area, ml: area),
                    pricePerRoomPerNight: int.tryParse(rateCtrl.text) ?? 2600,
                    capacityPerRoom: 3,
                    roomsAvailable: 8,
                    rating: 4.8,
                    amenities: const [
                      BiText(en: 'Clean AC Rooms', ml: 'എസി മുറികൾ'),
                    ],
                    idealFor: const [TripTypeId.family, TripTypeId.corporate],
                    available: true,
                  ),
                );
              }
              Navigator.pop(ctx);
            },
            child: const Text('Add'),
          ),
        ],
      ),
    );
  }

  Future<void> _openAddSpotDialog(
    BuildContext context,
    UllaasamStore store,
  ) async {
    final nameCtrl = TextEditingController();
    final areaCtrl = TextEditingController(text: 'Kozhikode');
    final feeCtrl = TextEditingController(text: '0');

    await showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Add Calicut Spot'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: nameCtrl,
              decoration: const InputDecoration(labelText: 'Spot Name'),
            ),
            TextField(
              controller: areaCtrl,
              decoration: const InputDecoration(labelText: 'Area'),
            ),
            TextField(
              controller: feeCtrl,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(labelText: 'Entry Fee ₹'),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              if (nameCtrl.text.trim().isNotEmpty) {
                final name = nameCtrl.text.trim();
                final area = areaCtrl.text.trim();
                store.addSpot(
                  CalicutSpot(
                    id: 'spot-${DateTime.now().millisecondsSinceEpoch}',
                    name: BiText(en: name, ml: name),
                    area: BiText(en: area, ml: area),
                    zone: SpotZone.coast,
                    durationHours: 2.0,
                    entryFeePerPerson: int.tryParse(feeCtrl.text) ?? 0,
                    description: const BiText(
                      en: 'Curated Kozhikode attraction.',
                      ml: 'കോഴിക്കോട്ടെ പ്രധാന വിനോദസഞ്ചാര കേന്ദ്രം.',
                    ),
                    bestTime: const BiText(en: '9:00 AM – 6:00 PM', ml: '9:00 AM – 6:00 PM'),
                    imageKey: 'assets/images/calicut-beach.jpg',
                    active: true,
                    tags: const [TripTypeId.family, TripTypeId.solo],
                  ),
                );
              }
              Navigator.pop(ctx);
            },
            child: const Text('Add'),
          ),
        ],
      ),
    );
  }
}
