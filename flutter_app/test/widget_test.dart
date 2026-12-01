import 'package:flutter_test/flutter_test.dart';
import 'package:ullaasam/data/seed_data.dart';
import 'package:ullaasam/main.dart';
import 'package:ullaasam/models/ullaasam_models.dart';
import 'package:ullaasam/services/pricing_engine.dart';
import 'package:ullaasam/state/ullaasam_store.dart';

void main() {
  group('PricingEngine', () {
    test('recommends Bike for 1-person Solo and Luxury Bus for 40-student Campus IV', () {
      final soloVeh = PricingEngine.getRecommendedVehicle(
        SeedData.vehicles,
        1,
        TripTypeId.solo,
      );
      expect(soloVeh.category, VehicleCategory.bike);

      final campusVeh = PricingEngine.getRecommendedVehicle(
        SeedData.vehicles,
        40,
        TripTypeId.campus,
      );
      expect(campusVeh.category, VehicleCategory.bus);
    });

    test('applies 8% campus discount for 15+ students and calculates rooms accurately', () {
      final origin = SeedData.keralaOrigins.firstWhere((o) => o.id == 'thrissur');
      final bus = SeedData.vehicles.firstWhere((v) => v.id == 'veh-bus');
      final food = SeedData.foodPlans.firstWhere((f) => f.id == 'food-campus');
      final stay = SeedData.stays.firstWhere((s) => s.id == 'stay-camp');
      final spots = SeedData.spots.take(3).toList();

      final breakdown = PricingEngine.calculate(
        tripType: TripTypeId.campus,
        travelersCount: 40,
        origin: origin,
        days: 2,
        nights: 1,
        vehicle: bus,
        vehicleUnits: 1,
        foodPlan: food,
        stay: stay,
        selectedSpots: spots,
        addons: const BookingAddons(campusLetter: true),
      );

      expect(breakdown.roomsCount, 7); // ceil(40 / 6)
      expect(breakdown.groupDiscount, (breakdown.subtotal * 0.08).round());
      expect(breakdown.totalCost, breakdown.subtotal - breakdown.groupDiscount);
    });
  });

  testWidgets('UllaasamApp renders bilingual switch and navigation tabs', (
    WidgetTester tester,
  ) async {
    final store = UllaasamStore();
    await tester.pumpWidget(UllaasamApp(storeOverride: store));
    await tester.pump();

    expect(find.text('Ullaasam'), findsOneWidget);
    expect(find.text('Explore'), findsOneWidget);
    expect(find.text('Plan Trip'), findsOneWidget);

    await tester.tap(find.text('മലയാളം'));
    await tester.pump();

    expect(find.text('ഉല്ലാസം'), findsOneWidget);
  });
}
