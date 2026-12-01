import 'dart:math';
import 'package:flutter/material.dart';
import '../l10n/app_strings.dart';
import '../models/ullaasam_models.dart';
import '../services/pricing_engine.dart';
import '../state/ullaasam_store.dart';
import '../widgets/ullaasam_widgets.dart';

class ExploreScreen extends StatefulWidget {
  final UllaasamStore store;

  const ExploreScreen({super.key, required this.store});

  @override
  State<ExploreScreen> createState() => _ExploreScreenState();
}

class _ExploreScreenState extends State<ExploreScreen> {
  TripTypeId _tripType = TripTypeId.family;
  String _originId = 'ernakulam';
  int _pax = 4;
  int _days = 2;

  @override
  Widget build(BuildContext context) {
    final store = widget.store;
    final locale = store.locale;

    final origin = store.origins.firstWhere(
      (o) => o.id == _originId,
      orElse: () => store.origins.first,
    );
    final recVehicle = PricingEngine.getRecommendedVehicle(
      store.vehicles,
      _pax,
      _tripType,
    );
    final recFood = store.foodPlans.firstWhere(
      (f) => f.available && f.idealFor.contains(_tripType),
      orElse: () => store.foodPlans.first,
    );
    final nights = max(0, _days - 1);
    final recStay = nights == 0
        ? store.stays.first
        : store.stays.firstWhere(
            (s) =>
                s.available &&
                s.tier != StayTier.daypass &&
                s.idealFor.contains(_tripType),
            orElse: () => store.stays[2],
          );
    final activeSpots = store.spots.where((s) => s.active).toList();
    final previewSpots = activeSpots.take(min(4, max(2, _days + 1))).toList();

    final quickPricing = PricingEngine.calculate(
      tripType: _tripType,
      travelersCount: _pax,
      origin: origin,
      days: _days,
      nights: nights,
      vehicle: recVehicle,
      vehicleUnits:
          PricingEngine.getEffectiveVehicleUnits(recVehicle, _pax, 1),
      foodPlan: recFood,
      stay: recStay,
      selectedSpots: previewSpots,
      addons: BookingAddons(
        campusLetter: _tripType == TripTypeId.campus,
        gstInvoice: _tripType == TripTypeId.corporate,
      ),
    );

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 28),
      children: [
        // Editorial Minimal Hero Card
        Container(
          decoration: BoxDecoration(
            color: UllaasamColors.surface,
            borderRadius: BorderRadius.circular(24),
            border: Border.all(color: UllaasamColors.border),
          ),
          clipBehavior: Clip.antiAlias,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SizedBox(
                height: 185,
                width: double.infinity,
                child: SpotArtwork(imageKey: 'assets/images/calicut-beach.jpg'),
              ),
              Padding(
                padding: const EdgeInsets.all(18),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      locale == AppLocale.ml
                          ? 'കോഴിക്കോട് • കേരളം'
                          : 'KOZHIKODE • KERALA',
                      style: const TextStyle(
                        fontSize: 11,
                        letterSpacing: 1.1,
                        fontWeight: FontWeight.w700,
                        color: UllaasamColors.gold,
                      ),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      locale == AppLocale.ml
                          ? 'ഒരാൾ മുതൽ കോളേജ് ടൂർ വരെ — ലളിതവും മനോഹരവുമായ കോഴിക്കോട് യാത്ര.'
                          : 'Effortless Calicut journeys, from bike to luxury coach.',
                      style: const TextStyle(
                        fontSize: 19,
                        fontWeight: FontWeight.w700,
                        color: UllaasamColors.ink,
                        height: 1.25,
                      ),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      locale == AppLocale.ml
                          ? 'കേരളത്തിലെവിടെ നിന്നും പിക്കപ്പ്, മലബാർ ഭക്ഷണം, മികച്ച താമസം.'
                          : 'Doorstep pickup anywhere in Kerala, Malabar food & handpicked stays.',
                      style: const TextStyle(
                        fontSize: 12.5,
                        color: UllaasamColors.muted,
                        height: 1.4,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 20),

        // Minimal Trip Launcher
        Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            color: UllaasamColors.surface,
            borderRadius: BorderRadius.circular(24),
            border: Border.all(color: UllaasamColors.border),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                child: Row(
                  children: store.tripTypes.map((tp) {
                    final selected = tp.id == _tripType;
                    return Padding(
                      padding: const EdgeInsets.only(right: 6),
                      child: ChoiceChip(
                        label: Text(tp.name.pick(locale)),
                        selected: selected,
                        showCheckmark: false,
                        onSelected: (_) => setState(() {
                          _tripType = tp.id;
                          _pax = tp.defaultPax;
                        }),
                        selectedColor: UllaasamColors.teal,
                        backgroundColor: UllaasamColors.cream,
                        labelStyle: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w600,
                          color: selected ? Colors.white : UllaasamColors.muted,
                        ),
                        side: BorderSide(
                          color: selected
                              ? UllaasamColors.teal
                              : UllaasamColors.border,
                        ),
                      ),
                    );
                  }).toList(),
                ),
              ),
              const SizedBox(height: 14),
              DropdownButtonFormField<String>(
                value: _originId,
                isExpanded: true,
                decoration: InputDecoration(
                  labelText: AppStrings.tr('comingFrom', locale),
                  labelStyle: const TextStyle(fontSize: 12),
                  filled: true,
                  fillColor: UllaasamColors.cream,
                  contentPadding:
                      const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(14),
                    borderSide: const BorderSide(color: UllaasamColors.border),
                  ),
                  enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(14),
                    borderSide: const BorderSide(color: UllaasamColors.border),
                  ),
                ),
                items: store.origins
                    .map(
                      (o) => DropdownMenuItem(
                        value: o.id,
                        child: Text(
                          '${o.name.pick(locale)} · ${o.distanceToCalicutKm} km',
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                    )
                    .toList(),
                onChanged: (val) {
                  if (val != null) setState(() => _originId = val);
                },
              ),
              const SizedBox(height: 10),
              Row(
                children: [
                  Expanded(
                    child: _MinimalCounter(
                      label: locale == AppLocale.ml ? 'പേർ' : 'Guests',
                      value: '$_pax',
                      onMinus: () => setState(() => _pax = max(1, _pax - 1)),
                      onPlus: () => setState(() => _pax = min(55, _pax + 1)),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: _MinimalCounter(
                      label: locale == AppLocale.ml ? 'ദിവസം' : 'Duration',
                      value: '${_days}D',
                      onMinus: () => setState(() => _days = max(1, _days - 1)),
                      onPlus: () => setState(() => _days = min(7, _days + 1)),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              Container(height: 1, color: UllaasamColors.border),
              const SizedBox(height: 14),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          '${recVehicle.name.pick(locale)} · ${_days > 1 ? '${_days - 1}N' : 'Day Trip'}',
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            fontSize: 12,
                            color: UllaasamColors.muted,
                          ),
                        ),
                        const SizedBox(height: 2),
                        RichText(
                          text: TextSpan(
                            style: const TextStyle(color: UllaasamColors.ink),
                            children: [
                              TextSpan(
                                text: PricingEngine.formatInr(
                                  quickPricing.perPersonCost,
                                ),
                                style: const TextStyle(
                                  fontSize: 18,
                                  fontWeight: FontWeight.w700,
                                  color: UllaasamColors.teal,
                                ),
                              ),
                              TextSpan(
                                text:
                                    ' / ${locale == AppLocale.ml ? 'ആൾ' : 'person'}',
                                style: const TextStyle(
                                  fontSize: 12,
                                  color: UllaasamColors.muted,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                  ElevatedButton(
                    onPressed: () => store.launchCustomPlanner(
                      tripType: _tripType,
                      originId: _originId,
                      pax: _pax,
                      days: _days,
                    ),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: UllaasamColors.teal,
                      foregroundColor: Colors.white,
                      elevation: 0,
                      padding: const EdgeInsets.symmetric(
                        horizontal: 18,
                        vertical: 12,
                      ),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14),
                      ),
                    ),
                    child: Text(
                      locale == AppLocale.ml ? 'പ്ലാൻ ചെയ്യാം →' : 'Customize →',
                      style: const TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 24),

        // Curated Journeys
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              locale == AppLocale.ml
                  ? 'തിരഞ്ഞെടുത്ത പാക്കേജുകൾ'
                  : 'Curated Journeys',
              style: const TextStyle(
                fontSize: 15,
                fontWeight: FontWeight.w700,
                color: UllaasamColors.ink,
              ),
            ),
            Text(
              locale == AppLocale.ml ? 'ഭക്ഷണം + താമസം' : 'All-inclusive',
              style: const TextStyle(
                fontSize: 12,
                color: UllaasamColors.muted,
              ),
            ),
          ],
        ),
        const SizedBox(height: 12),
        ...store.signaturePackages.map((pkg) {
          final originPkg = store.origins.firstWhere(
            (o) => o.id == pkg.originId,
            orElse: () => store.origins.first,
          );
          final vehPkg = store.vehicles.firstWhere(
            (v) => v.id == pkg.vehicleId,
            orElse: () => store.vehicles.first,
          );
          final foodPkg = store.foodPlans.firstWhere(
            (f) => f.id == pkg.foodPlanId,
            orElse: () => store.foodPlans.first,
          );
          final stayPkg = store.stays.firstWhere(
            (s) => s.id == pkg.stayId,
            orElse: () => store.stays.first,
          );
          final spotsPkg =
              store.spots.where((s) => pkg.spotIds.contains(s.id)).toList();

          final price = PricingEngine.calculate(
            tripType: pkg.tripType,
            travelersCount: pkg.travelersCount,
            origin: originPkg,
            days: pkg.days,
            nights: pkg.nights,
            vehicle: vehPkg,
            vehicleUnits: pkg.vehicleUnits,
            foodPlan: foodPkg,
            stay: stayPkg,
            selectedSpots: spotsPkg,
            addons: BookingAddons(
              campusLetter: pkg.tripType == TripTypeId.campus,
              gstInvoice: pkg.tripType == TripTypeId.corporate,
            ),
          );

          return InkWell(
            borderRadius: BorderRadius.circular(20),
            onTap: () => store.applySignaturePackage(pkg),
            child: Container(
              margin: const EdgeInsets.only(bottom: 12),
              decoration: BoxDecoration(
                color: UllaasamColors.surface,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: UllaasamColors.border),
              ),
              clipBehavior: Clip.antiAlias,
              child: Row(
                children: [
                  SizedBox(
                    width: 108,
                    height: 108,
                    child: SpotArtwork(imageKey: pkg.imageKey),
                  ),
                  Expanded(
                    child: Padding(
                      padding: const EdgeInsets.all(14),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            '${pkg.badge.pick(locale)} · ${pkg.days}D/${pkg.nights}N',
                            style: const TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w600,
                              color: UllaasamColors.gold,
                            ),
                          ),
                          const SizedBox(height: 3),
                          Text(
                            pkg.title.pick(locale),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(
                              fontSize: 14,
                              fontWeight: FontWeight.w700,
                              color: UllaasamColors.ink,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            '${vehPkg.name.pick(locale)} · ${stayPkg.name.pick(locale)}',
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(
                              fontSize: 11.5,
                              color: UllaasamColors.muted,
                            ),
                          ),
                          const SizedBox(height: 8),
                          Text(
                            '${PricingEngine.formatInr(price.perPersonCost)} / ${locale == AppLocale.ml ? 'ആൾ' : 'person'}',
                            style: const TextStyle(
                              fontSize: 13.5,
                              fontWeight: FontWeight.w700,
                              color: UllaasamColors.teal,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
          );
        }),
        const SizedBox(height: 16),

        // Minimal Fleet Strip
        Text(
          locale == AppLocale.ml
              ? 'വാഹനങ്ങൾ — ബൈക്ക് മുതൽ ബസ് വരെ'
              : 'Fleet — Bike to Bus',
          style: const TextStyle(
            fontSize: 15,
            fontWeight: FontWeight.w700,
            color: UllaasamColors.ink,
          ),
        ),
        const SizedBox(height: 12),
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          itemCount: store.vehicles.where((v) => v.available).length,
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 2,
            mainAxisSpacing: 10,
            crossAxisSpacing: 10,
            childAspectRatio: 1.45,
          ),
          itemBuilder: (context, index) {
            final veh = store.vehicles.where((v) => v.available).toList()[index];
            return InkWell(
              borderRadius: BorderRadius.circular(18),
              onTap: () => store.launchCustomPlanner(
                tripType: _tripType,
                originId: _originId,
                pax: max(_pax, veh.minPax).clamp(veh.minPax, veh.maxPax),
                days: _days,
                vehicleId: veh.id,
              ),
              child: Container(
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: UllaasamColors.surface,
                  borderRadius: BorderRadius.circular(18),
                  border: Border.all(color: UllaasamColors.border),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Icon(
                          vehicleCategoryIconData(veh.category),
                          color: UllaasamColors.teal,
                          size: 20,
                        ),
                        Text(
                          '${veh.minPax}–${veh.maxPax} ${locale == AppLocale.ml ? 'പേർ' : 'pax'}',
                          style: const TextStyle(
                            fontSize: 11,
                            color: UllaasamColors.muted,
                          ),
                        ),
                      ],
                    ),
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          veh.name.pick(locale),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            fontSize: 12.5,
                            fontWeight: FontWeight.w700,
                            color: UllaasamColors.ink,
                          ),
                        ),
                        Text(
                          '${PricingEngine.formatInr(veh.dayRateOrBase)}/${locale == AppLocale.ml ? 'ദിവസം' : 'day'}',
                          style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                            color: UllaasamColors.teal,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            );
          },
        ),
        const SizedBox(height: 24),

        // Editorial Calicut Highlights Gallery
        Text(
          AppStrings.tr('topSpotsTitle', locale),
          style: const TextStyle(
            fontSize: 15,
            fontWeight: FontWeight.w700,
            color: UllaasamColors.ink,
          ),
        ),
        const SizedBox(height: 12),
        SizedBox(
          height: 175,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            itemCount: activeSpots.length,
            separatorBuilder: (_, __) => const SizedBox(width: 12),
            itemBuilder: (context, index) {
              final sp = activeSpots[index];
              return Container(
                width: 195,
                decoration: BoxDecoration(
                  color: UllaasamColors.surface,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: UllaasamColors.border),
                ),
                clipBehavior: Clip.antiAlias,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Expanded(
                      child: SizedBox(
                        width: double.infinity,
                        child: SpotArtwork(imageKey: sp.imageKey),
                      ),
                    ),
                    Padding(
                      padding: const EdgeInsets.all(11),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            sp.name.pick(locale),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(
                              fontSize: 12.5,
                              fontWeight: FontWeight.w700,
                              color: UllaasamColors.ink,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            '${sp.area.pick(locale)} · ${sp.durationHours}h',
                            style: const TextStyle(
                              fontSize: 11,
                              color: UllaasamColors.muted,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              );
            },
          ),
        ),
      ],
    );
  }
}

extension on VehicleOption {
  int get dayRateOrBase => basePerDay;
}

class _MinimalCounter extends StatelessWidget {
  final String label;
  final String value;
  final VoidCallback onMinus;
  final VoidCallback onPlus;

  const _MinimalCounter({
    required this.label,
    required this.value,
    required this.onMinus,
    required this.onPlus,
  });

  @override
  Widget build(BuildContext context) {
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
            style: const TextStyle(
              fontSize: 12,
              color: UllaasamColors.muted,
            ),
          ),
          Row(
            children: [
              InkWell(
                onTap: onMinus,
                child: const Icon(Icons.remove, size: 17, color: UllaasamColors.teal),
              ),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 10),
                child: Text(
                  value,
                  style: const TextStyle(
                    fontSize: 13.5,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ),
              InkWell(
                onTap: onPlus,
                child: const Icon(Icons.add, size: 17, color: UllaasamColors.teal),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
