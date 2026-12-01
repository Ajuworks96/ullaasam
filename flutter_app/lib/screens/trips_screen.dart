import 'package:flutter/material.dart';
import '../l10n/app_strings.dart';
import '../models/ullaasam_models.dart';
import '../services/pricing_engine.dart';
import '../state/ullaasam_store.dart';
import '../widgets/ullaasam_widgets.dart';

class TripsScreen extends StatefulWidget {
  final UllaasamStore store;

  const TripsScreen({super.key, required this.store});

  @override
  State<TripsScreen> createState() => _TripsScreenState();
}

class _TripsScreenState extends State<TripsScreen> {
  String _query = '';

  @override
  Widget build(BuildContext context) {
    final store = widget.store;
    final locale = store.locale;
    final highlighted = store.highlightedBookingId;

    final filtered = store.bookings.where((b) {
      final q = _query.trim().toLowerCase();
      if (q.isEmpty) return true;
      return b.id.toLowerCase().contains(q) ||
          b.contactName.toLowerCase().contains(q) ||
          b.pickupPoint.toLowerCase().contains(q) ||
          b.organizationName.toLowerCase().contains(q);
    }).toList();

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        if (highlighted != null) ...[
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: UllaasamColors.mintBg,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: UllaasamColors.teal),
            ),
            child: Row(
              children: [
                const Icon(
                  Icons.check_circle_outline_rounded,
                  color: UllaasamColors.teal,
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Text(
                    locale == AppLocale.ml
                        ? '$highlighted സ്ഥിരീകരിച്ചു. ബോർഡിംഗ് പാസ് താഴെ കാണാം.'
                        : 'Reserved $highlighted — your boarding pass is ready below.',
                    style: const TextStyle(
                      fontSize: 12.5,
                      fontWeight: FontWeight.w600,
                      color: UllaasamColors.teal,
                    ),
                  ),
                ),
                IconButton(
                  onPressed: store.clearHighlightedBooking,
                  icon: const Icon(Icons.close, size: 18),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
        ],

        TextField(
          onChanged: (val) => setState(() => _query = val),
          decoration: InputDecoration(
            prefixIcon: const Icon(Icons.search, size: 19),
            hintText: AppStrings.tr('searchHint', locale),
            hintStyle: const TextStyle(fontSize: 12.5),
            filled: true,
            fillColor: UllaasamColors.surface,
            contentPadding: const EdgeInsets.symmetric(vertical: 12),
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(16),
              borderSide: const BorderSide(color: UllaasamColors.border),
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(16),
              borderSide: const BorderSide(color: UllaasamColors.border),
            ),
          ),
        ),
        const SizedBox(height: 16),

        ...filtered.map((booking) {
          final vehicle = store.vehicles.firstWhere(
            (v) => v.id == booking.vehicleId,
            orElse: () => store.vehicles.first,
          );
          final stay = store.stays.firstWhere(
            (s) => s.id == booking.stayId,
            orElse: () => store.stays.first,
          );

          return Container(
            margin: const EdgeInsets.only(bottom: 14),
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              color: UllaasamColors.surface,
              borderRadius: BorderRadius.circular(22),
              border: Border.all(
                color: booking.id == highlighted
                    ? UllaasamColors.teal
                    : UllaasamColors.border,
              ),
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
                            booking.id,
                            style: const TextStyle(
                              fontSize: 11.5,
                              fontWeight: FontWeight.w700,
                              color: UllaasamColors.gold,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            '${booking.contactName}${booking.organizationName.isNotEmpty ? ' · ${booking.organizationName}' : ''}',
                            style: const TextStyle(
                              fontSize: 15,
                              fontWeight: FontWeight.w700,
                              color: UllaasamColors.ink,
                            ),
                          ),
                        ],
                      ),
                    ),
                    BookingStatusBadge(
                      status: booking.status,
                      locale: locale,
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        booking.pickupPoint,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(
                          fontSize: 12.5,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                    const Padding(
                      padding: EdgeInsets.symmetric(horizontal: 8),
                      child: Icon(
                        Icons.arrow_forward_rounded,
                        size: 14,
                        color: UllaasamColors.muted,
                      ),
                    ),
                    const Text(
                      'Kozhikode',
                      style: TextStyle(
                        fontSize: 12.5,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ),
                const Divider(height: 22),
                Row(
                  children: [
                    Expanded(
                      child: _passMeta(
                        locale == AppLocale.ml ? 'സമയം' : 'Schedule',
                        '${booking.startDate} · ${booking.pickupTime}',
                      ),
                    ),
                    Expanded(
                      child: _passMeta(
                        AppStrings.tr('pickupOtp', locale),
                        booking.pickupOtp,
                        accent: true,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 10),
                Row(
                  children: [
                    Expanded(
                      child: _passMeta(
                        locale == AppLocale.ml ? 'വാഹനം' : 'Ride',
                        vehicle.name.pick(locale),
                      ),
                    ),
                    Expanded(
                      child: _passMeta(
                        locale == AppLocale.ml ? 'താമസം' : 'Stay',
                        stay.name.pick(locale),
                      ),
                    ),
                  ],
                ),
                if (booking.assignedDriver != null) ...[
                  const SizedBox(height: 12),
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.symmetric(
                      horizontal: 12,
                      vertical: 9,
                    ),
                    decoration: BoxDecoration(
                      color: UllaasamColors.cream,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: UllaasamColors.border),
                    ),
                    child: Text(
                      '${booking.assignedDriver!.name} · ${booking.assignedDriver!.vehicleReg} · ${booking.assignedDriver!.phone}',
                      style: const TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                ],
                const Divider(height: 22),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      '${PricingEngine.formatInr(booking.pricing.totalCost)} (${PricingEngine.formatInr(booking.pricing.perPersonCost)}/pax)',
                      style: const TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w700,
                        color: UllaasamColors.teal,
                      ),
                    ),
                    if (booking.status != BookingStatus.cancelled &&
                        booking.status != BookingStatus.completed)
                      TextButton(
                        onPressed: () => store.updateBookingStatus(
                          booking.id,
                          BookingStatus.cancelled,
                        ),
                        child: Text(
                          AppStrings.tr('cancelTrip', locale),
                          style: const TextStyle(
                            fontSize: 12,
                            color: Color(0xFF9F1239),
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                  ],
                ),
              ],
            ),
          );
        }),
      ],
    );
  }

  Widget _passMeta(String label, String val, {bool accent = false}) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: const TextStyle(fontSize: 11, color: UllaasamColors.muted),
        ),
        const SizedBox(height: 2),
        Text(
          val,
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
          style: TextStyle(
            fontSize: 12.5,
            fontWeight: FontWeight.w700,
            color: accent ? UllaasamColors.teal : UllaasamColors.ink,
          ),
        ),
      ],
    );
  }
}
