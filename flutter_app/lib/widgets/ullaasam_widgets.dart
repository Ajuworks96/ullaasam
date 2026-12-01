import 'package:flutter/material.dart';
import '../l10n/app_strings.dart';
import '../models/ullaasam_models.dart';

class UllaasamColors {
  static const teal = Color(0xFF0A3D39);
  static const tealDark = Color(0xFF072B28);
  static const gold = Color(0xFFC28E3A);
  static const amber = Color(0xFFC28E3A);
  static const amberBright = Color(0xFFC28E3A);
  static const amberSoft = Color(0xFFF6EFE2);
  static const cream = Color(0xFFFAF8F4);
  static const sand = Color(0xFFF3EFE7);
  static const surface = Color(0xFFFFFFFF);
  static const border = Color(0xFFE8E2D6);
  static const mintBg = Color(0xFFF0F5F4);
  static const mintBorder = Color(0xFFD2E2DF);
  static const ink = Color(0xFF161E1D);
  static const muted = Color(0xFF6B7875);
}

IconData tripTypeIconData(TripTypeId type) {
  switch (type) {
    case TripTypeId.solo:
      return Icons.person_outline_rounded;
    case TripTypeId.family:
      return Icons.family_restroom_rounded;
    case TripTypeId.friends:
      return Icons.groups_outlined;
    case TripTypeId.campus:
      return Icons.school_outlined;
    case TripTypeId.corporate:
      return Icons.work_outline_rounded;
  }
}

IconData vehicleCategoryIconData(VehicleCategory category) {
  switch (category) {
    case VehicleCategory.bike:
      return Icons.two_wheeler_rounded;
    case VehicleCategory.car:
      return Icons.directions_car_outlined;
    case VehicleCategory.suv:
      return Icons.airport_shuttle_outlined;
    case VehicleCategory.tempo:
      return Icons.rv_hookup_outlined;
    case VehicleCategory.minibus:
    case VehicleCategory.bus:
      return Icons.directions_bus_outlined;
  }
}

class SpotArtwork extends StatelessWidget {
  final String imageKey;
  final BoxFit fit;

  const SpotArtwork({
    super.key,
    required this.imageKey,
    this.fit = BoxFit.cover,
  });

  @override
  Widget build(BuildContext context) {
    if (imageKey == 'painter:thusharagiri') {
      return CustomPaint(
        painter: _ThusharagiriPainter(),
        child: const SizedBox.expand(),
      );
    }
    return Image.asset(
      imageKey,
      fit: fit,
      errorBuilder: (context, error, stackTrace) {
        return Container(
          color: UllaasamColors.teal,
          child: const Center(
            child: Icon(
              Icons.landscape_outlined,
              color: Color(0xFFE5C78E),
              size: 32,
            ),
          ),
        );
      },
    );
  }
}

class _ThusharagiriPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final skyPaint = Paint()
      ..shader = const LinearGradient(
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
        colors: [Color(0xFFEDE8DC), Color(0xFFD5E6E1), Color(0xFF1F5A53)],
      ).createShader(Rect.fromLTWH(0, 0, size.width, size.height));
    canvas.drawRect(Rect.fromLTWH(0, 0, size.width, size.height), skyPaint);

    final sunPaint = Paint()..color = const Color(0xFFFAF4E4);
    canvas.drawCircle(
      Offset(size.width * 0.74, size.height * 0.24),
      size.shortestSide * 0.10,
      sunPaint,
    );

    final hillPaint = Paint()..color = const Color(0xFF0E443E);
    final hillPath = Path()
      ..moveTo(0, size.height * 0.56)
      ..quadraticBezierTo(
        size.width * 0.24,
        size.height * 0.34,
        size.width * 0.5,
        size.height * 0.48,
      )
      ..quadraticBezierTo(
        size.width * 0.78,
        size.height * 0.32,
        size.width,
        size.height * 0.52,
      )
      ..lineTo(size.width, size.height)
      ..lineTo(0, size.height)
      ..close();
    canvas.drawPath(hillPath, hillPaint);

    final cliffPaint = Paint()..color = const Color(0xFF09312D);
    canvas.drawRect(
      Rect.fromLTWH(
        size.width * 0.35,
        size.height * 0.38,
        size.width * 0.3,
        size.height * 0.45,
      ),
      cliffPaint,
    );

    final waterPaint = Paint()
      ..shader = const LinearGradient(
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
        colors: [Colors.white, Color(0xFFE3F5F6), Color(0xFF8CCBD0)],
      ).createShader(
        Rect.fromLTWH(
          size.width * 0.42,
          size.height * 0.38,
          size.width * 0.16,
          size.height * 0.46,
        ),
      );
    final fallsPath = Path()
      ..moveTo(size.width * 0.44, size.height * 0.38)
      ..lineTo(size.width * 0.56, size.height * 0.38)
      ..lineTo(size.width * 0.59, size.height * 0.84)
      ..lineTo(size.width * 0.41, size.height * 0.84)
      ..close();
    canvas.drawPath(fallsPath, waterPaint);

    final poolPaint = Paint()..color = const Color(0xFF083935);
    canvas.drawRect(
      Rect.fromLTWH(0, size.height * 0.82, size.width, size.height * 0.18),
      poolPaint,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

class BookingStatusBadge extends StatelessWidget {
  final BookingStatus status;
  final AppLocale locale;

  const BookingStatusBadge({
    super.key,
    required this.status,
    required this.locale,
  });

  @override
  Widget build(BuildContext context) {
    Color dot;
    Color bg;
    Color fg;
    switch (status) {
      case BookingStatus.pending:
        dot = const Color(0xFFD97706);
        bg = const Color(0xFFFAF5EA);
        fg = const Color(0xFF785116);
      case BookingStatus.confirmed:
        dot = const Color(0xFF059669);
        bg = const Color(0xFFEDF7F3);
        fg = const Color(0xFF0A4D3C);
      case BookingStatus.driverAssigned:
        dot = const Color(0xFF0284C7);
        bg = const Color(0xFFEEF6FB);
        fg = const Color(0xFF0C4A6E);
      case BookingStatus.pickedUp:
      case BookingStatus.exploring:
        dot = UllaasamColors.teal;
        bg = UllaasamColors.mintBg;
        fg = UllaasamColors.teal;
      case BookingStatus.completed:
        dot = const Color(0xFF57534E);
        bg = const Color(0xFFF2F0EC);
        fg = const Color(0xFF44403C);
      case BookingStatus.cancelled:
        dot = const Color(0xFFE11D48);
        bg = const Color(0xFFFDF2F4);
        fg = const Color(0xFF881337);
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: UllaasamColors.border),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 6,
            height: 6,
            decoration: BoxDecoration(color: dot, shape: BoxShape.circle),
          ),
          const SizedBox(width: 6),
          Text(
            AppStrings.statusLabel(status, locale),
            style: TextStyle(
              fontSize: 11,
              fontWeight: FontWeight.w600,
              color: fg,
            ),
          ),
        ],
      ),
    );
  }
}

class LanguageSwitchPill extends StatelessWidget {
  final AppLocale locale;
  final ValueChanged<AppLocale> onChanged;

  const LanguageSwitchPill({
    super.key,
    required this.locale,
    required this.onChanged,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(2),
      decoration: BoxDecoration(
        color: UllaasamColors.sand,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: UllaasamColors.border),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          _pillButton(
            label: 'EN',
            selected: locale == AppLocale.en,
            onTap: () => onChanged(AppLocale.en),
          ),
          _pillButton(
            label: 'മലയാളം',
            selected: locale == AppLocale.ml,
            onTap: () => onChanged(AppLocale.ml),
          ),
        ],
      ),
    );
  }

  Widget _pillButton({
    required String label,
    required bool selected,
    required VoidCallback onTap,
  }) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
        decoration: BoxDecoration(
          color: selected ? UllaasamColors.teal : Colors.transparent,
          borderRadius: BorderRadius.circular(18),
        ),
        child: Text(
          label,
          style: TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.w600,
            color: selected ? Colors.white : UllaasamColors.muted,
          ),
        ),
      ),
    );
  }
}
