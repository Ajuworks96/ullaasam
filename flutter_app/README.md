# Ullaasam (ഉല്ലാസം) — Calicut & Kerala Tourism Flutter App

Mobile-first bilingual (**English + മലയാളം**) Flutter app for booking complete **Calicut (Kozhikode)** tourism packages from anywhere in Kerala.

## Key Features
- **All Trip Types & Group Sizes**: Solo (1 person), Family, Friends Gang, School/College IV & Excursions (with automatic 8% group discount), and Corporate/Job Team Outings (with GST invoice option & 5% discount).
- **Pickup & Drop Anywhere in Kerala**: Supports all 14 Kerala districts + Calicut Airport (CCJ) + Bengaluru Gateway with custom pickup/drop addresses and live distance pricing.
- **Bike to Bus Fleet**: Explorer Bike/Scooter (with multi-bike convoy support), AC Sedan, Innova/SUV, 17-Seater Tempo Traveller, 26-Seater Mini Bus, and 49-Seater Luxury Tourist Bus.
- **Complete Food & Accommodation Builder**: Malabar meal plans (Kozhikode Biryani, Parotta, Kallummakkaya, Sulaimani, Halwa) with Veg/Non-Veg/Mixed/Jain dietary filters, and auto-calculated room allocation across Hostels, Heritage Homestays, 3-Star Hotels, Beach Resorts, and Forest Group Camps.
- **My Trips & Boarding Pass**: Digital trip passes with 4-digit Boarding OTP, live status tracker, and assigned driver details persisted locally via `shared_preferences`.
- **Operator Control Centre**: Manage bookings, assign drivers/vehicles, advance trip status, toggle/add Bike-to-Bus fleet items, stays, food plans, and Calicut attractions.

## Setup & Run Instructions

Since Flutter SDK was not installed on this workstation when the project files were created, run these commands once on a machine with **Flutter 3.22+** installed:

```bash
flutter create . --platforms=android,ios,web
flutter pub get
flutter analyze
flutter test
```

Run on Android Emulator / Device or Chrome Web Preview:

```bash
flutter run -d chrome
# or
flutter run
```
