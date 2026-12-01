'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Minus, Plus } from 'lucide-react';
import {
  calculatePackagePricing,
  formatINR,
  getEffectiveVehicleUnits,
  getRecommendedVehicle,
} from '@/lib/pricing';
import {
  INITIAL_DB,
  KERALA_ORIGINS,
  SIGNATURE_PACKAGES,
  TRIP_TYPES,
} from '@/lib/seed-data';
import type { CatalogResponse, TripTypeId } from '@/lib/types';
import { useLanguage } from './LanguageProvider';
import { SiteShell } from './SiteShell';

const DEFAULT_CATALOG: CatalogResponse = {
  tripTypes: TRIP_TYPES,
  origins: KERALA_ORIGINS,
  vehicles: INITIAL_DB.vehicles,
  foodPlans: INITIAL_DB.foodPlans,
  stays: INITIAL_DB.stays,
  spots: INITIAL_DB.spots,
  signaturePackages: SIGNATURE_PACKAGES,
};

export function HomeClient() {
  const { t, pick, locale } = useLanguage();
  const [catalog, setCatalog] = useState<CatalogResponse>(DEFAULT_CATALOG);

  const [tripType, setTripType] = useState<TripTypeId>('family');
  const [originId, setOriginId] = useState<string>('ernakulam');
  const [pax, setPax] = useState<number>(4);
  const [days, setDays] = useState<number>(2);

  useEffect(() => {
    let active = true;
    fetch('/api/catalog')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: CatalogResponse | null) => {
        if (active && data?.vehicles) {
          setCatalog(data);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const handleSelectTripType = (id: TripTypeId) => {
    setTripType(id);
    const meta = catalog.tripTypes.find((item) => item.id === id);
    if (meta) {
      setPax(meta.defaultPax);
    }
  };

  const quickEstimate = useMemo(() => {
    const origin =
      catalog.origins.find((o) => o.id === originId) || catalog.origins[0];
    const vehicle = getRecommendedVehicle(catalog.vehicles, pax, tripType);
    const foodPlan =
      catalog.foodPlans.find(
        (f) => f.available && f.idealFor.includes(tripType),
      ) || catalog.foodPlans[0];
    const nights = Math.max(0, days - 1);
    const stay =
      nights === 0
        ? catalog.stays[0]
        : catalog.stays.find(
            (s) => s.available && s.tier !== 'daypass' && s.idealFor.includes(tripType),
          ) || catalog.stays[2];
    const selectedSpots = catalog.spots
      .filter((s) => s.active)
      .slice(0, Math.min(4, days + 1));

    const pricing = calculatePackagePricing({
      tripType,
      travelersCount: pax,
      origin,
      days,
      nights,
      vehicle,
      vehicleUnits: getEffectiveVehicleUnits(vehicle, pax, 1),
      foodPlan,
      stay,
      selectedSpots,
      addons: {
        tourGuide: false,
        photography: false,
        campfire: false,
        campusLetter: tripType === 'campus',
        gstInvoice: tripType === 'corporate',
      },
    });

    return { origin, vehicle, pricing };
  }, [catalog, originId, pax, days, tripType]);

  const plannerHref = `/planner?tripType=${tripType}&origin=${originId}&pax=${pax}&days=${days}`;

  return (
    <SiteShell>
      {/* Full-Bleed Scenic Hero */}
      <section className="relative bg-zinc-900">
        <div className="relative h-[430px] sm:h-[500px] w-full overflow-hidden">
          <Image
            src="/images/calicut-beach.jpg"
            alt="Kozhikode Beach at sunset"
            fill
            priority
            className="object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/20" />
          <div className="relative z-10 mx-auto max-w-6xl h-full px-4 sm:px-6 flex flex-col justify-end pb-14 sm:pb-20 text-white">
            <p className="text-xs font-medium tracking-widest uppercase text-amber-200/90 mb-2">
              {t('heroOverline')}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight max-w-2xl leading-[1.08]">
              {t('heroTitle')}
            </h1>
            <p className="mt-3 text-sm sm:text-base text-zinc-100/90 max-w-xl leading-relaxed">
              {t('heroDesc')}
            </p>
          </div>
        </div>

        {/* Overlapping Horizontal Search / Quote Bar */}
        <div className="relative z-20 mx-auto max-w-6xl px-4 sm:px-6 -mt-8 sm:-mt-10">
          <div className="rounded-2xl bg-white shadow-[0_12px_40px_rgba(0,0,0,0.08)] border border-zinc-200 p-4 sm:p-5 space-y-4">
            {/* Subtle Trip Type Switch */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-3">
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                {catalog.tripTypes.map((item) => {
                  const selected = item.id === tripType;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectTripType(item.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                        selected
                          ? 'bg-zinc-900 text-white'
                          : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100'
                      }`}
                    >
                      {pick(item.name)}
                    </button>
                  );
                })}
              </div>
              <span className="hidden md:inline text-xs text-zinc-500">
                {pick(quickEstimate.vehicle.name)} ·{' '}
                <strong className="text-[#113932]">
                  {formatINR(quickEstimate.pricing.perPersonCost)}
                </strong>
                /{t('perPerson')}
              </span>
            </div>

            {/* Horizontal Form Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              <div className="sm:col-span-5">
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                  {t('comingFrom')}
                </label>
                <select
                  value={originId}
                  onChange={(e) => setOriginId(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 py-2.5 text-sm font-medium text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#113932]"
                >
                  {catalog.origins.map((origin) => (
                    <option key={origin.id} value={origin.id}>
                      {pick(origin.name)} ({origin.distanceToCalicutKm} km)
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                  {t('howManyPax')}
                </label>
                <div className="flex items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 py-2">
                  <button
                    type="button"
                    aria-label="Decrease guests"
                    onClick={() => setPax((p) => Math.max(1, p - 1))}
                    className="text-zinc-500 hover:text-zinc-900"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="text-sm font-semibold tabular-nums">{pax}</span>
                  <button
                    type="button"
                    aria-label="Increase guests"
                    onClick={() => setPax((p) => Math.min(55, p + 1))}
                    className="text-zinc-500 hover:text-zinc-900"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                  {t('howManyDays')}
                </label>
                <div className="flex items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 py-2">
                  <button
                    type="button"
                    aria-label="Decrease days"
                    onClick={() => setDays((d) => Math.max(1, d - 1))}
                    className="text-zinc-500 hover:text-zinc-900"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="text-sm font-semibold tabular-nums">{days}D</span>
                  <button
                    type="button"
                    aria-label="Increase days"
                    onClick={() => setDays((d) => Math.min(7, d + 1))}
                    className="text-zinc-500 hover:text-zinc-900"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="sm:col-span-3 sm:pt-4">
                <Link
                  href={plannerHref}
                  className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#113932] hover:bg-[#0B2823] text-white py-2.5 px-4 text-sm font-semibold transition"
                >
                  <span>{t('launchPlanner')}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Signature Packages — Borderless Photo Cards (Airbnb / Boutique Travel style) */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-14 sm:py-16 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900">
              {t('readyPackages')}
            </h2>
            <p className="text-sm text-zinc-500 mt-1">
              {locale === 'ml'
                ? 'പിക്കപ്പ്, വാഹനം, ഭക്ഷണം, താമസം എന്നിവയെല്ലാം ഒന്നിച്ച്'
                : 'Doorstep pickup, vehicle, Malabar meals, and stay bundled cleanly.'}
            </p>
          </div>
          <Link
            href="/planner"
            className="text-xs font-semibold text-[#113932] hover:underline"
          >
            {locale === 'ml' ? 'സ്വന്തമായി പ്ലാൻ ചെയ്യുക →' : 'Create custom itinerary →'}
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {catalog.signaturePackages.map((pkg) => {
            const origin =
              catalog.origins.find((o) => o.id === pkg.originId) ||
              catalog.origins[0];
            const vehicle =
              catalog.vehicles.find((v) => v.id === pkg.vehicleId) ||
              catalog.vehicles[0];
            const foodPlan =
              catalog.foodPlans.find((f) => f.id === pkg.foodPlanId) ||
              catalog.foodPlans[0];
            const stay =
              catalog.stays.find((s) => s.id === pkg.stayId) ||
              catalog.stays[0];
            const spots = catalog.spots.filter((sp) =>
              pkg.spotIds.includes(sp.id),
            );

            const price = calculatePackagePricing({
              tripType: pkg.tripType,
              travelersCount: pkg.travelersCount,
              origin,
              days: pkg.days,
              nights: pkg.nights,
              vehicle,
              vehicleUnits: pkg.vehicleUnits,
              foodPlan,
              stay,
              selectedSpots: spots,
              addons: {
                tourGuide: false,
                photography: false,
                campfire: false,
                campusLetter: pkg.tripType === 'campus',
                gstInvoice: pkg.tripType === 'corporate',
              },
            });

            return (
              <Link
                key={pkg.id}
                href={`/planner?pkg=${pkg.id}`}
                className="group block space-y-3"
              >
                <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-zinc-100">
                  <Image
                    src={pkg.image}
                    alt={pick(pkg.title)}
                    fill
                    className="object-cover group-hover:scale-[1.03] transition duration-300"
                  />
                  <span className="absolute top-3 left-3 rounded-md bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-zinc-900 shadow-sm">
                    {pick(pkg.badge)}
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-base font-semibold text-zinc-900 group-hover:text-[#113932] transition truncate">
                      {pick(pkg.title)}
                    </h3>
                    <span className="text-xs text-zinc-500 shrink-0">
                      {pkg.days}D/{pkg.nights}N
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 line-clamp-1">
                    {pick(pkg.subtitle)}
                  </p>
                  <p className="text-sm font-semibold text-zinc-900 pt-0.5 tabular-nums">
                    {formatINR(price.perPersonCost)}{' '}
                    <span className="font-normal text-zinc-500">
                      / {t('perPerson')}
                    </span>
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Warm Stone Band — Bike to 49-Seater Bus */}
      <section className="bg-[#F7F5F0] border-y border-zinc-200/70 py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900">
              {t('fleetPreviewTitle')}
            </h2>
            <p className="text-sm text-zinc-600 mt-1.5">
              {locale === 'ml'
                ? '1 പേർക്ക് ബൈക്കും ഫാമിലിക്ക് ഇന്നോവയും കോളേജിന് ലക്ഷ്വറി ബസും — ആളുകളുടെ എണ്ണത്തിനനുസരിച്ച്.'
                : 'Solo two-wheelers, family sedans & Innovas, 17-seat Tempos, and 49-seat AC coaches for schools & offices.'}
            </p>
          </div>

          <div className="divide-y divide-zinc-200/80 bg-white rounded-2xl border border-zinc-200/80 overflow-hidden">
            {catalog.vehicles
              .filter((v) => v.available)
              .map((veh) => (
                <Link
                  key={veh.id}
                  href={`/planner?vehicle=${veh.id}&pax=${veh.minPax}`}
                  className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 px-5 py-4 hover:bg-zinc-50 transition"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-semibold text-zinc-900">
                        {pick(veh.name)}
                      </span>
                      <span className="text-xs text-zinc-400">
                        {veh.minPax}–{veh.maxPax} {locale === 'ml' ? 'പേർ' : 'pax'}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      {veh.modelExample} · {veh.ac ? 'AC' : 'Open Rider'}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <span className="text-sm font-semibold text-zinc-900 tabular-nums">
                        {formatINR(veh.basePerDay)}
                      </span>
                      <span className="text-xs text-zinc-500">
                        /{locale === 'ml' ? 'ദിവസം' : 'day'}
                      </span>
                    </div>
                    <ArrowRight className="h-4 w-4 text-zinc-400" />
                  </div>
                </Link>
              ))}
          </div>
        </div>
      </section>

      {/* Split Editorial Story — Malabar Food & Stays */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-14 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 relative aspect-[4/3] rounded-2xl overflow-hidden bg-zinc-100">
            <Image
              src="/images/malabar-food.jpg"
              alt="Kozhikode Dum Biryani, Parotta, Sulaimani and Halwa"
              fill
              className="object-cover"
            />
          </div>

          <div className="lg:col-span-6 space-y-5">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900">
              {t('foodHighlightTitle')}
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
              {t('foodHighlightDesc')}
            </p>
            <div className="space-y-2.5 pt-1 text-sm text-zinc-700">
              {[
                {
                  en: 'Coastal hostels & heritage Tharavadu homestays',
                  ml: 'ബീച്ച് ഹോസ്റ്റലുകളും മലബാർ തറവാട് ഹോംസ്റ്റേകളും',
                },
                {
                  en: '3-star city hotels & Beypore backwater resorts',
                  ml: '3-സ്റ്റാർ സിറ്റി ഹോട്ടലുകളും ബേപ്പൂർ റിസോർട്ടുകളും',
                },
                {
                  en: 'Separate boys & girls forest camps for college IVs',
                  ml: 'കോളേജ് IV-കൾക്കായി പ്രത്യേക ഗ്രൂപ്പ് ക്യാമ്പുകൾ',
                },
              ].map((line) => (
                <div key={line.en} className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-[#113932] shrink-0" />
                  <span>{pick(line)}</span>
                </div>
              ))}
            </div>
            <div className="pt-2">
              <Link
                href="/planner"
                className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 hover:border-zinc-900 px-4 py-2.5 text-xs font-semibold text-zinc-900 transition"
              >
                <span>{t('launchPlanner')}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Destinations Strip */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-16 space-y-6">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-zinc-900">
          {t('topSpotsTitle')}
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {catalog.spots
            .filter((s) => s.active)
            .slice(0, 4)
            .map((spot) => (
              <div key={spot.id} className="space-y-2">
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-zinc-100">
                  <Image
                    src={spot.image}
                    alt={pick(spot.name)}
                    fill
                    className="object-cover"
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold text-zinc-900">
                    {pick(spot.name)}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {pick(spot.area)} · {spot.durationHours}h
                  </p>
                </div>
              </div>
            ))}
        </div>
      </section>
    </SiteShell>
  );
}
