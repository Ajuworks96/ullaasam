import 'package:flutter/material.dart';
import 'l10n/app_strings.dart';
import 'screens/admin_screen.dart';
import 'screens/explore_screen.dart';
import 'screens/planner_screen.dart';
import 'screens/trips_screen.dart';
import 'state/ullaasam_store.dart';
import 'widgets/ullaasam_widgets.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const UllaasamApp());
}

class UllaasamApp extends StatefulWidget {
  final UllaasamStore? storeOverride;

  const UllaasamApp({super.key, this.storeOverride});

  @override
  State<UllaasamApp> createState() => _UllaasamAppState();
}

class _UllaasamAppState extends State<UllaasamApp> {
  late final UllaasamStore _store;

  @override
  void initState() {
    super.initState();
    _store = widget.storeOverride ?? UllaasamStore();
    _store.init();
  }

  @override
  void dispose() {
    if (widget.storeOverride == null) {
      _store.dispose();
    }
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _store,
      builder: (context, _) {
        final locale = _store.locale;
        return MaterialApp(
          title: 'Ullaasam (ഉല്ലാസം)',
          debugShowCheckedModeBanner: false,
          theme: ThemeData(
            useMaterial3: true,
            colorScheme: ColorScheme.fromSeed(
              seedColor: UllaasamColors.teal,
              surface: UllaasamColors.surface,
            ),
            scaffoldBackgroundColor: UllaasamColors.sand,
          ),
          home: Scaffold(
            backgroundColor: UllaasamColors.sand,
            appBar: AppBar(
              backgroundColor: UllaasamColors.surface,
              surfaceTintColor: Colors.transparent,
              elevation: 0,
              bottom: PreferredSize(
                preferredSize: const Size.fromHeight(1),
                child: Container(height: 1, color: UllaasamColors.border),
              ),
              title: Row(
                children: [
                  Container(
                    width: 34,
                    height: 34,
                    decoration: BoxDecoration(
                      color: UllaasamColors.teal,
                      borderRadius: BorderRadius.circular(10),
                    ),
                    alignment: Alignment.center,
                    child: const Text(
                      'ഉ',
                      style: TextStyle(
                        color: Color(0xFFF3DFAF),
                        fontSize: 16,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          AppStrings.tr('brandName', locale),
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            color: UllaasamColors.ink,
                            fontSize: 16,
                            fontWeight: FontWeight.w700,
                            letterSpacing: -0.2,
                          ),
                        ),
                        Text(
                          locale == AppLocale.ml ? 'കോഴിക്കോട്' : 'Calicut • Kerala',
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            color: UllaasamColors.muted,
                            fontSize: 11,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              actions: [
                Padding(
                  padding: const EdgeInsets.only(right: 12),
                  child: LanguageSwitchPill(
                    locale: locale,
                    onChanged: _store.setLocale,
                  ),
                ),
              ],
            ),
            body: Center(
              child: ConstrainedBox(
                constraints: BoxConstraints(
                  maxWidth: _store.activeTabIndex == 3 ? 920 : 480,
                ),
                child: Container(
                  color: UllaasamColors.cream,
                  child: IndexedStack(
                    index: _store.activeTabIndex,
                    children: [
                      ExploreScreen(store: _store),
                      PlannerScreen(store: _store),
                      TripsScreen(store: _store),
                      AdminScreen(store: _store),
                    ],
                  ),
                ),
              ),
            ),
            bottomNavigationBar: NavigationBar(
              selectedIndex: _store.activeTabIndex,
              height: 64,
              backgroundColor: UllaasamColors.surface,
              surfaceTintColor: Colors.transparent,
              indicatorColor: UllaasamColors.mintBg,
              onDestinationSelected: _store.setTab,
              destinations: [
                NavigationDestination(
                  icon: const Icon(Icons.explore_outlined),
                  selectedIcon: const Icon(Icons.explore, color: UllaasamColors.teal),
                  label: AppStrings.tr('navExplore', locale),
                ),
                NavigationDestination(
                  icon: const Icon(Icons.tune_outlined),
                  selectedIcon: const Icon(Icons.tune, color: UllaasamColors.teal),
                  label: AppStrings.tr('navPlan', locale),
                ),
                NavigationDestination(
                  icon: const Icon(Icons.confirmation_number_outlined),
                  selectedIcon: const Icon(
                    Icons.confirmation_number,
                    color: UllaasamColors.teal,
                  ),
                  label: AppStrings.tr('navTrips', locale),
                ),
                NavigationDestination(
                  icon: const Icon(Icons.dashboard_outlined),
                  selectedIcon: const Icon(
                    Icons.dashboard_rounded,
                    color: UllaasamColors.teal,
                  ),
                  label: AppStrings.tr('navAdmin', locale),
                ),
              ],
            ),
          ),
        );
      },
    );
  }
}
