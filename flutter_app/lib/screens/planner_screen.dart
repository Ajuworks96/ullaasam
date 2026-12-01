import 'package:flutter/material.dart';
import '../l10n/app_strings.dart';
import '../models/ullaasam_models.dart';
import '../services/pricing_engine.dart';
import '../state/ullaasam_store.dart';
import '../widgets/ullaasam_widgets.dart';

class PlannerScreen extends StatefulWidget {
  final UllaasamStore store;

  const PlannerScreen({super.key, required this.store});

  @override
  State<PlannerScreen> createState() => _PlannerScreenState();
}

class _PlannerScreenState extends State<PlannerScreen> {
  final _pickupCtrl = TextEditingController();
  final _dropCtrl = TextEditingController();
  final _nameCtrl = TextEditingController();
  final _phoneCtrl = TextEditingController();
  final _orgCtrl = TextEditingController();
  final _notesCtrl = TextEditingController();

  String _errorMsg = '';
  bool _submitting = false;

  @override
  void initState() {
    super.initState();
    _syncControllersFromDraft();
    widget.store.addListener(_syncControllersFromDraft);
  }

  void _syncControllersFromDraft() {
    final draft = widget.store.draft;
    if (_pickupCtrl.text != draft.pickupPoint) {
      _pickupCtrl.text = draft.pickupPoint;
    }
    if (_dropCtrl.text != draft.dropPoint) {
      _dropCtrl.text = draft.dropPoint;
    }
  }

  @override
  void dispose() {
    widget.store.removeListener(_syncControllersFromDraft);
    _pickupCtrl.dispose();
    _dropCtrl.dispose();
    _nameCtrl.dispose();
    _phoneCtrl.dispose();
    _orgCtrl.dispose();
    _notesCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final store = widget.store;
    final locale = store.locale;
    final draft = store.draft;
    final step = store.plannerStep.clamp(0, 3);
    final pricing = store.draftPricing;

    final stepTitles = [
      locale == AppLocale.ml ? '1. റൂട്ട്' : '1. Route',
      locale == AppLocale.ml ? '2. വാഹനം' : '2. Ride',
      locale == AppLocale.ml ? '3. സ്റ്റേ & ഫുഡ്' : '3. Stay & Food',
      locale == AppLocale.ml ? '4. ബുക്ക്' : '4. Confirm',
    ];

    return Column(
      children: [
        // Minimal Stepper Bar
        Container(
          width: double.infinity,
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 12),
          decoration: const BoxDecoration(
            color: UllaasamColors.surface,
            border: Border(bottom: BorderSide(color: UllaasamColors.border)),
          ),
          child: SizedBox(
            height: 34,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              itemCount: stepTitles.length,
              separatorBuilder: (_, __) => const SizedBox(width: 8),
              itemBuilder: (context, idx) {
                final isCurrent = idx == step;
                final isDone = idx < step;
                return GestureDetector(
                  onTap: () => store.setPlannerStep(idx),
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 14),
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      color: isCurrent
                          ? UllaasamColors.teal
                          : isDone
                              ? UllaasamColors.mintBg
                              : UllaasamColors.cream,
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(
                        color: isCurrent
                            ? UllaasamColors.teal
                            : UllaasamColors.border,
                      ),
                    ),
                    child: Text(
                      stepTitles[idx],
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                        color: isCurrent
                            ? Colors.white
                            : isDone
                                ? UllaasamColors.teal
                                : UllaasamColors.muted,
                      ),
                    ),
                  ),
                );
              },
            ),
          ),
        ),

        // Step Body
        Expanded(
          child: ListView(
            padding: const EdgeInsets.all(16),
            children: [
              if (step == 0) _buildRouteStep(context, store, locale),
              if (step == 1) _buildRideStep(store, locale),
              if (step == 2) _buildStayFoodStep(store, locale),
              if (step == 3) _buildConfirmStep(store, locale, pricing),
              const SizedBox(height: 16),
            ],
          ),
        ),

        // Clean Light Floating Footer
        Container(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 12),
          decoration: const BoxDecoration(
            color: UllaasamColors.surface,
            border: Border(top: BorderSide(color: UllaasamColors.border)),
          ),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text(
                      '${draft.travelersCount} ${locale == AppLocale.ml ? 'പേർ' : 'pax'} · ${draft.days}D/${draft.nights}N',
                      style: const TextStyle(
                        fontSize: 11.5,
                        color: UllaasamColors.muted,
                      ),
                    ),
                    Text(
                      PricingEngine.formatInr(pricing.totalCost),
                      style: const TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.w700,
                        color: UllaasamColors.teal,
                      ),
                    ),
                  ],
                ),
              ),
              if (step > 0) ...[
                OutlinedButton(
                  onPressed: () => store.setPlannerStep(step - 1),
                  style: OutlinedButton.styleFrom(
                    foregroundColor: UllaasamColors.ink,
                    side: const BorderSide(color: UllaasamColors.border),
                    padding: const EdgeInsets.symmetric(
                      horizontal: 14,
                      vertical: 11,
                    ),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(14),
                    ),
                  ),
                  child: Text(
                    AppStrings.tr('prevStep', locale),
                    style: const TextStyle(
                      fontSize: 12.5,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
                const SizedBox(width: 8),
              ],
              if (step < 3)
                ElevatedButton(
                  onPressed: () => store.setPlannerStep(step + 1),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: UllaasamColors.teal,
                    foregroundColor: Colors.white,
                    elevation: 0,
                    padding: const EdgeInsets.symmetric(
                      horizontal: 18,
                      vertical: 11,
                    ),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(14),
                    ),
                  ),
                  child: Text(
                    '${AppStrings.tr('nextStep', locale)} →',
                    style: const TextStyle(
                      fontSize: 12.5,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                )
              else
                ElevatedButton(
                  onPressed: _submitting ? null : () => _submit(store, locale),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: UllaasamColors.teal,
                    foregroundColor: Colors.white,
                    elevation: 0,
                    padding: const EdgeInsets.symmetric(
                      horizontal: 18,
                      vertical: 11,
                    ),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(14),
                    ),
                  ),
                  child: Text(
                    _submitting
                        ? (locale == AppLocale.ml ? 'സേവ്...' : 'Saving...')
                        : (locale == AppLocale.ml ? 'ബുക്ക് ചെയ്യുക ✓' : 'Reserve Package ✓'),
                    style: const TextStyle(
                      fontSize: 12.5,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildRouteStep(
    BuildContext context,
    UllaasamStore store,
    AppLocale locale,
  ) {
    final draft = store.draft;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        _sectionCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _labelText(AppStrings.tr('tripProfile', locale)),
              const SizedBox(height: 10),
              Wrap(
                spacing: 6,
                runSpacing: 6,
                children: store.tripTypes.map((tp) {
                  final active = tp.id == draft.tripType;
                  return ChoiceChip(
                    label: Text(tp.name.pick(locale)),
                    selected: active,
                    showCheckmark: false,
                    selectedColor: UllaasamColors.teal,
                    backgroundColor: UllaasamColors.cream,
                    labelStyle: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                      color: active ? Colors.white : UllaasamColors.muted,
                    ),
                    side: BorderSide(
                      color: active
                          ? UllaasamColors.teal
                          : UllaasamColors.border,
                    ),
                    onSelected: (_) => store.updateDraftTripType(tp.id),
                  );
                }).toList(),
              ),
              const SizedBox(height: 16),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  _labelText(AppStrings.tr('howManyPax', locale)),
                  Row(
                    children: [
                      _stepBtn(
                        Icons.remove,
                        () => store.updateDraftPax(draft.travelersCount - 1),
                      ),
                      Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 12),
                        child: Text(
                          '${draft.travelersCount}',
                          style: const TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      ),
                      _stepBtn(
                        Icons.add,
                        () => store.updateDraftPax(draft.travelersCount + 1),
                      ),
                    ],
                  ),
                ],
              ),
              const SizedBox(height: 10),
              Wrap(
                spacing: 6,
                runSpacing: 6,
                children: [1, 2, 4, 6, 15, 36, 50].map((n) {
                  final active = draft.travelersCount == n;
                  return GestureDetector(
                    onTap: () => store.updateDraftPax(n),
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 11,
                        vertical: 5,
                      ),
                      decoration: BoxDecoration(
                        color: active
                            ? UllaasamColors.teal
                            : UllaasamColors.cream,
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(
                          color: active
                              ? UllaasamColors.teal
                              : UllaasamColors.border,
                        ),
                      ),
                      child: Text(
                        '$n',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w600,
                          color: active ? Colors.white : UllaasamColors.ink,
                        ),
                      ),
                    ),
                  );
                }).toList(),
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),
        _sectionCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _labelText(AppStrings.tr('comingFrom', locale)),
              const SizedBox(height: 8),
              DropdownButtonFormField<String>(
                value: draft.originId,
                isExpanded: true,
                decoration: _inputDecoration(''),
                items: store.origins
                    .map(
                      (o) => DropdownMenuItem(
                        value: o.id,
                        child: Text(
                          '${o.name.pick(locale)} · ${o.distanceToCalicutKm} km',
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(fontSize: 13),
                        ),
                      ),
                    )
                    .toList(),
                onChanged: (val) {
                  if (val != null) {
                    store.updateDraftOrigin(val);
                  }
                },
              ),
              const SizedBox(height: 10),
              TextField(
                controller: _pickupCtrl,
                onChanged: store.updatePickupPoint,
                decoration: _inputDecoration(
                  AppStrings.tr('pickupAddressLabel', locale),
                ),
              ),
              const SizedBox(height: 4),
              CheckboxListTile(
                value: draft.sameReturnDrop,
                onChanged: (v) => store.toggleSameReturnDrop(v ?? true),
                contentPadding: EdgeInsets.zero,
                controlAffinity: ListTileControlAffinity.leading,
                activeColor: UllaasamColors.teal,
                title: Text(
                  AppStrings.tr('sameAsPickup', locale),
                  style: const TextStyle(fontSize: 12.5),
                ),
              ),
              if (!draft.sameReturnDrop) ...[
                TextField(
                  controller: _dropCtrl,
                  onChanged: store.updateDropPoint,
                  decoration: _inputDecoration(
                    AppStrings.tr('dropAddressLabel', locale),
                  ),
                ),
                const SizedBox(height: 10),
              ],
              Row(
                children: [
                  Expanded(
                    child: OutlinedButton.icon(
                      onPressed: () async {
                        final picked = await showDatePicker(
                          context: context,
                          firstDate: DateTime.now(),
                          lastDate:
                              DateTime.now().add(const Duration(days: 365)),
                          initialDate: DateTime.tryParse(draft.startDate) ??
                              DateTime.now().add(const Duration(days: 3)),
                        );
                        if (picked != null) {
                          store.updateSchedule(
                            startDate:
                                '${picked.year}-${picked.month.toString().padLeft(2, '0')}-${picked.day.toString().padLeft(2, '0')}',
                          );
                        }
                      },
                      style: OutlinedButton.styleFrom(
                        foregroundColor: UllaasamColors.ink,
                        side: const BorderSide(color: UllaasamColors.border),
                        padding: const EdgeInsets.symmetric(vertical: 12),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(14),
                        ),
                      ),
                      icon: const Icon(Icons.calendar_today_outlined, size: 15),
                      label: Text(
                        draft.startDate,
                        style: const TextStyle(fontSize: 12),
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: OutlinedButton.icon(
                      onPressed: () async {
                        final parts = draft.pickupTime.split(':');
                        final picked = await showTimePicker(
                          context: context,
                          initialTime: TimeOfDay(
                            hour: int.tryParse(parts.first) ?? 6,
                            minute: int.tryParse(parts.last) ?? 0,
                          ),
                        );
                        if (picked != null) {
                          store.updateSchedule(
                            pickupTime:
                                '${picked.hour.toString().padLeft(2, '0')}:${picked.minute.toString().padLeft(2, '0')}',
                          );
                        }
                      },
                      style: OutlinedButton.styleFrom(
                        foregroundColor: UllaasamColors.ink,
                        side: const BorderSide(color: UllaasamColors.border),
                        padding: const EdgeInsets.symmetric(vertical: 12),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(14),
                        ),
                      ),
                      icon: const Icon(Icons.access_time_outlined, size: 15),
                      label: Text(
                        draft.pickupTime,
                        style: const TextStyle(fontSize: 12),
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 10),
              Row(
                children: [
                  Expanded(
                    child: _compactCounter(
                      locale == AppLocale.ml ? 'ദിവസം' : 'Days',
                      '${draft.days}D',
                      () => store.updateDraftDays(draft.days - 1),
                      () => store.updateDraftDays(draft.days + 1),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: _compactCounter(
                      locale == AppLocale.ml ? 'രാത്രി' : 'Nights',
                      '${draft.nights}N',
                      () => store.updateDraftNights(draft.nights - 1),
                      () => store.updateDraftNights(draft.nights + 1),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildRideStep(UllaasamStore store, AppLocale locale) {
    final draft = store.draft;
    final origin = store.selectedOrigin;
    final recommended = PricingEngine.getRecommendedVehicle(
      store.vehicles,
      draft.travelersCount,
      draft.tripType,
    );

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: store.vehicles.where((v) => v.available).map((veh) {
        final isSelected = veh.id == draft.vehicleId;
        final isRec = veh.id == recommended.id;
        final units = PricingEngine.getEffectiveVehicleUnits(
          veh,
          draft.travelersCount,
          isSelected ? draft.vehicleUnits : 1,
        );
        final estCost = (origin.distanceToCalicutKm * 2 * veh.ratePerKm +
                draft.days * veh.basePerDay +
                draft.days * 85 * veh.ratePerKm) *
            units;

        return GestureDetector(
          onTap: () => store.selectVehicle(veh.id),
          child: Container(
            margin: const EdgeInsets.only(bottom: 10),
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: isSelected
                  ? UllaasamColors.mintBg
                  : UllaasamColors.surface,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(
                color: isSelected
                    ? UllaasamColors.teal
                    : UllaasamColors.border,
                width: isSelected ? 1.5 : 1,
              ),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Icon(
                      vehicleCategoryIconData(veh.category),
                      color: UllaasamColors.teal,
                      size: 24,
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Flexible(
                                child: Text(
                                  veh.name.pick(locale),
                                  style: const TextStyle(
                                    fontSize: 14,
                                    fontWeight: FontWeight.w700,
                                  ),
                                ),
                              ),
                              if (isRec) ...[
                                const SizedBox(width: 6),
                                Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 8,
                                    vertical: 2,
                                  ),
                                  decoration: BoxDecoration(
                                    color: UllaasamColors.amberSoft,
                                    borderRadius: BorderRadius.circular(10),
                                  ),
                                  child: Text(
                                    AppStrings.tr('recommendedBadge', locale),
                                    style: const TextStyle(
                                      fontSize: 10.5,
                                      fontWeight: FontWeight.w700,
                                      color: UllaasamColors.gold,
                                    ),
                                  ),
                                ),
                              ],
                            ],
                          ),
                          const SizedBox(height: 2),
                          Text(
                            '${veh.modelExample} · ${veh.minPax}–${veh.maxPax} pax',
                            style: const TextStyle(
                              fontSize: 11.5,
                              color: UllaasamColors.muted,
                            ),
                          ),
                        ],
                      ),
                    ),
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        Text(
                          PricingEngine.formatInr(estCost),
                          style: const TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.w700,
                            color: UllaasamColors.teal,
                          ),
                        ),
                        if (units > 1)
                          Text(
                            '$units units',
                            style: const TextStyle(
                              fontSize: 11,
                              color: UllaasamColors.muted,
                            ),
                          ),
                      ],
                    ),
                  ],
                ),
                if (isSelected && veh.supportsMultiUnit) ...[
                  const Divider(height: 20),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        AppStrings.tr('unitsLabel', locale),
                        style: const TextStyle(
                          fontSize: 12.5,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      Row(
                        children: [
                          _stepBtn(
                            Icons.remove,
                            () => store.updateVehicleUnits(draft.vehicleUnits - 1),
                          ),
                          Padding(
                            padding: const EdgeInsets.symmetric(horizontal: 10),
                            child: Text(
                              '$units',
                              style: const TextStyle(fontWeight: FontWeight.w700),
                            ),
                          ),
                          _stepBtn(
                            Icons.add,
                            () => store.updateVehicleUnits(draft.vehicleUnits + 1),
                          ),
                        ],
                      ),
                    ],
                  ),
                ],
              ],
            ),
          ),
        );
      }).toList(),
    );
  }

  Widget _buildStayFoodStep(UllaasamStore store, AppLocale locale) {
    final draft = store.draft;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            _labelText(AppStrings.tr('foodLine', locale)),
            Wrap(
              spacing: 4,
              children: DietPreference.values.map((d) {
                final active = d == draft.dietPreference;
                return GestureDetector(
                  onTap: () => store.selectDiet(d),
                  child: Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 9,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      color: active
                          ? UllaasamColors.teal
                          : UllaasamColors.surface,
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: UllaasamColors.border),
                    ),
                    child: Text(
                      AppStrings.dietLabel(d, locale),
                      style: TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w600,
                        color: active ? Colors.white : UllaasamColors.muted,
                      ),
                    ),
                  ),
                );
              }).toList(),
            ),
          ],
        ),
        const SizedBox(height: 10),
        ...store.foodPlans.where((f) => f.available).map((plan) {
          final active = plan.id == draft.foodPlanId;
          final total =
              plan.pricePerPersonPerDay * draft.travelersCount * draft.days;
          return GestureDetector(
            onTap: () => store.selectFoodPlan(plan.id),
            child: Container(
              margin: const EdgeInsets.only(bottom: 10),
              padding: const EdgeInsets.all(15),
              decoration: BoxDecoration(
                color: active
                    ? UllaasamColors.mintBg
                    : UllaasamColors.surface,
                borderRadius: BorderRadius.circular(18),
                border: Border.all(
                  color: active
                      ? UllaasamColors.teal
                      : UllaasamColors.border,
                  width: active ? 1.5 : 1,
                ),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          plan.name.pick(locale),
                          style: const TextStyle(
                            fontSize: 13.5,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          plan.subtitle.pick(locale),
                          style: const TextStyle(
                            fontSize: 11.5,
                            color: UllaasamColors.muted,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 8),
                  Text(
                    PricingEngine.formatInr(total),
                    style: const TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.w700,
                      color: UllaasamColors.teal,
                    ),
                  ),
                ],
              ),
            ),
          );
        }),
        const SizedBox(height: 14),
        _labelText('${AppStrings.tr('stayLine', locale)} · ${draft.nights}N'),
        const SizedBox(height: 10),
        ...store.stays
            .where((s) =>
                s.available &&
                (draft.nights == 0
                    ? s.tier == StayTier.daypass
                    : s.tier != StayTier.daypass))
            .map((stay) {
          final active = stay.id == draft.stayId;
          final rooms = (draft.nights == 0 || stay.tier == StayTier.daypass)
              ? 0
              : (draft.travelersCount / stay.capacityPerRoom).ceil();
          final stayTotal = rooms * draft.nights * stay.pricePerRoomPerNight;
          return GestureDetector(
            onTap: () => store.selectStay(stay.id),
            child: Container(
              margin: const EdgeInsets.only(bottom: 10),
              padding: const EdgeInsets.all(15),
              decoration: BoxDecoration(
                color: active
                    ? UllaasamColors.mintBg
                    : UllaasamColors.surface,
                borderRadius: BorderRadius.circular(18),
                border: Border.all(
                  color: active
                      ? UllaasamColors.teal
                      : UllaasamColors.border,
                  width: active ? 1.5 : 1,
                ),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          stay.name.pick(locale),
                          style: const TextStyle(
                            fontSize: 13.5,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          '${stay.area.pick(locale)}${rooms > 0 ? ' · $rooms rooms' : ''}',
                          style: const TextStyle(
                            fontSize: 11.5,
                            color: UllaasamColors.muted,
                          ),
                        ),
                      ],
                    ),
                  ),
                  Text(
                    PricingEngine.formatInr(stayTotal),
                    style: const TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.w700,
                      color: UllaasamColors.teal,
                    ),
                  ),
                ],
              ),
            ),
          );
        }),
      ],
    );
  }

  Widget _buildConfirmStep(
    UllaasamStore store,
    AppLocale locale,
    PriceBreakdown pricing,
  ) {
    final draft = store.draft;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        _sectionCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _labelText(AppStrings.tr('stepSpots', locale)),
              const SizedBox(height: 10),
              Wrap(
                spacing: 6,
                runSpacing: 6,
                children: store.spots.where((s) => s.active).map((spot) {
                  final on = draft.spotIds.contains(spot.id);
                  return FilterChip(
                    label: Text(spot.name.pick(locale)),
                    selected: on,
                    onSelected: (_) => store.toggleSpot(spot.id),
                    selectedColor: UllaasamColors.teal,
                    checkmarkColor: Colors.white,
                    backgroundColor: UllaasamColors.cream,
                    labelStyle: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                      color: on ? Colors.white : UllaasamColors.ink,
                    ),
                    side: BorderSide(
                      color: on ? UllaasamColors.teal : UllaasamColors.border,
                    ),
                  );
                }).toList(),
              ),
              const SizedBox(height: 12),
              Wrap(
                spacing: 12,
                children: [
                  _addonToggle(
                    locale == AppLocale.ml ? 'ഗൈഡ്' : 'Local Guide',
                    draft.addons.tourGuide,
                    (v) => store.updateAddons(
                      draft.addons.copyWith(tourGuide: v),
                    ),
                  ),
                  _addonToggle(
                    locale == AppLocale.ml ? 'ഫോട്ടോ' : 'Photography',
                    draft.addons.photography,
                    (v) => store.updateAddons(
                      draft.addons.copyWith(photography: v),
                    ),
                  ),
                  if (draft.nights > 0)
                    _addonToggle(
                      locale == AppLocale.ml ? 'ക്യാമ്പ് ഫയർ' : 'Campfire',
                      draft.addons.campfire,
                      (v) => store.updateAddons(
                        draft.addons.copyWith(campfire: v),
                      ),
                    ),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),
        _sectionCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _labelText(AppStrings.tr('contactDetails', locale)),
              const SizedBox(height: 10),
              TextField(
                controller: _nameCtrl,
                decoration: _inputDecoration(
                  '${AppStrings.tr('fullName', locale)} *',
                ),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: _phoneCtrl,
                keyboardType: TextInputType.phone,
                decoration: _inputDecoration(
                  '${AppStrings.tr('phoneNumber', locale)} *',
                ),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: _orgCtrl,
                decoration: _inputDecoration(AppStrings.tr('orgName', locale)),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: _notesCtrl,
                decoration:
                    _inputDecoration(AppStrings.tr('specialNotes', locale)),
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),
        Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            color: UllaasamColors.surface,
            borderRadius: BorderRadius.circular(20),
            border: Border.all(color: UllaasamColors.teal, width: 1.4),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                AppStrings.tr('priceSummary', locale),
                style: const TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w700,
                  color: UllaasamColors.teal,
                ),
              ),
              const SizedBox(height: 12),
              _line(
                '${AppStrings.tr('pickupDropLine', locale)} (${pricing.roundTripKm} km)',
                PricingEngine.formatInr(pricing.pickupDropCost),
              ),
              _line(
                '${AppStrings.tr('localTravelLine', locale)} (${draft.days}D)',
                PricingEngine.formatInr(pricing.localTravelCost),
              ),
              _line(
                AppStrings.tr('foodLine', locale),
                PricingEngine.formatInr(pricing.foodCost),
              ),
              _line(
                '${AppStrings.tr('stayLine', locale)} (${pricing.roomsCount} rooms × ${draft.nights}N)',
                PricingEngine.formatInr(pricing.stayCost),
              ),
              _line(
                AppStrings.tr('spotsLine', locale),
                PricingEngine.formatInr(pricing.spotsCost + pricing.addonsCost),
              ),
              if (pricing.groupDiscount > 0)
                _line(
                  AppStrings.tr('discountLine', locale),
                  '−${PricingEngine.formatInr(pricing.groupDiscount)}',
                  highlight: true,
                ),
              const Divider(height: 22),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    AppStrings.tr('totalPackage', locale),
                    style: const TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      Text(
                        PricingEngine.formatInr(pricing.totalCost),
                        style: const TextStyle(
                          fontSize: 19,
                          fontWeight: FontWeight.w700,
                          color: UllaasamColors.teal,
                        ),
                      ),
                      Text(
                        '${PricingEngine.formatInr(pricing.perPersonCost)} / ${locale == AppLocale.ml ? 'ആൾ' : 'person'}',
                        style: const TextStyle(
                          fontSize: 11.5,
                          color: UllaasamColors.muted,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ],
          ),
        ),
        if (_errorMsg.isNotEmpty) ...[
          const SizedBox(height: 10),
          Text(
            _errorMsg,
            style: const TextStyle(
              color: Color(0xFF9F1239),
              fontSize: 12.5,
              fontWeight: FontWeight.w600,
            ),
          ),
        ],
      ],
    );
  }

  Future<void> _submit(UllaasamStore store, AppLocale locale) async {
    final digits = _phoneCtrl.text.replaceAll(RegExp(r'\D'), '');
    if (_nameCtrl.text.trim().isEmpty || digits.length < 7) {
      setState(() {
        _errorMsg = locale == AppLocale.ml
            ? 'ദയവായി ശരിയായ പേരും ഫോൺ നമ്പറും നൽകുക.'
            : 'Please enter a valid contact name and mobile number.';
      });
      return;
    }

    setState(() {
      _errorMsg = '';
      _submitting = true;
    });

    await store.confirmBooking(
      contactName: _nameCtrl.text,
      contactPhone: _phoneCtrl.text,
      organizationName: _orgCtrl.text,
      specialNotes: _notesCtrl.text,
    );

    if (mounted) setState(() => _submitting = false);
  }

  Widget _sectionCard({required Widget child}) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: UllaasamColors.surface,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: UllaasamColors.border),
      ),
      child: child,
    );
  }

  Widget _labelText(String text) {
    return Text(
      text,
      style: const TextStyle(
        fontSize: 12,
        fontWeight: FontWeight.w700,
        color: UllaasamColors.muted,
      ),
    );
  }

  InputDecoration _inputDecoration(String label) {
    return InputDecoration(
      labelText: label.isEmpty ? null : label,
      labelStyle: const TextStyle(fontSize: 12.5),
      filled: true,
      fillColor: UllaasamColors.cream,
      contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: const BorderSide(color: UllaasamColors.border),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: const BorderSide(color: UllaasamColors.border),
      ),
    );
  }

  Widget _stepBtn(IconData icon, VoidCallback onTap) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(14),
      child: Container(
        width: 28,
        height: 28,
        decoration: BoxDecoration(
          color: UllaasamColors.cream,
          shape: BoxShape.circle,
          border: Border.all(color: UllaasamColors.border),
        ),
        child: Icon(icon, size: 15, color: UllaasamColors.teal),
      ),
    );
  }

  Widget _compactCounter(
    String label,
    String value,
    VoidCallback onMinus,
    VoidCallback onPlus,
  ) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
      decoration: BoxDecoration(
        color: UllaasamColors.cream,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: UllaasamColors.border),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            label,
            style: const TextStyle(fontSize: 12, color: UllaasamColors.muted),
          ),
          Row(
            children: [
              InkWell(
                onTap: onMinus,
                child: const Icon(Icons.remove, size: 16, color: UllaasamColors.teal),
              ),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 8),
                child: Text(
                  value,
                  style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700),
                ),
              ),
              InkWell(
                onTap: onPlus,
                child: const Icon(Icons.add, size: 16, color: UllaasamColors.teal),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _addonToggle(
    String label,
    bool value,
    ValueChanged<bool> onChanged,
  ) {
    return FilterChip(
      label: Text(label),
      selected: value,
      onSelected: onChanged,
      selectedColor: UllaasamColors.mintBg,
      backgroundColor: UllaasamColors.cream,
      labelStyle: TextStyle(
        fontSize: 11.5,
        fontWeight: FontWeight.w600,
        color: value ? UllaasamColors.teal : UllaasamColors.muted,
      ),
      side: BorderSide(
        color: value ? UllaasamColors.teal : UllaasamColors.border,
      ),
    );
  }

  Widget _line(String label, String value, {bool highlight = false}) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 6),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Expanded(
            child: Text(
              label,
              style: TextStyle(
                fontSize: 12,
                color: highlight
                    ? const Color(0xFF065F46)
                    : UllaasamColors.muted,
                fontWeight: highlight ? FontWeight.w600 : FontWeight.w400,
              ),
            ),
          ),
          Text(
            value,
            style: TextStyle(
              fontSize: 12.5,
              fontWeight: FontWeight.w600,
              color: highlight ? const Color(0xFF065F46) : UllaasamColors.ink,
            ),
          ),
        ],
      ),
    );
  }
}
