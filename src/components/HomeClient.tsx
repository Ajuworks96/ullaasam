'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Minus, Plus } from 'lucide-react';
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
import { VehicleCategoryIcon } from './TripIcons';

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
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-10 space-y-12 sm:space-y-16">
        {/* Editorial Split Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-[#C28E3A]">
                {t('heroOverline')}
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#161E1D] leading-[1.15]">
                {t('heroTitle')}
              </h1>
              <p className="text-sm sm:text-base text-[#6B7875] leading-relaxed max-w-xl">
                {t('heroDesc')}
              </p>
            </div>

            {/* Minimal Trip Launcher Card */}
            <div className="rounded-3xl bg-white border border-[#E8E2D6] p-5 space-y-4">
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {catalog.tripTypes.map((item) => {
                  const selected = item.id === tripType;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectTripType(item.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition border ${
                        selected
                          ? 'bg-[#0A3D39] text-white border-[#0A3D39]'
                          : 'bg-[#FAF8F4] text-[#6B7875] border-[#E8E2D6] hover:text-[#161E1D]'
                      }`}
                    >
                      {pick(item.name)}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2.5">
                <select
                  aria-label={t('comingFrom')}
                  value={originId}
                  onChange={(e) => setOriginId(e.target.value)}
                  className="w-full rounded-xl border border-[#E8E2D6] bg-[#FAF8F4] px-3.5 py-2.5 text-sm font-medium text-[#161E1D] focus:outline-none focus:ring-2 focus:ring-[#0A3D39]"
                >
                  {catalog.origins.map((origin) => (
                    <option key={origin.id} value={origin.id}>
                      {pick(origin.name)} · {origin.distanceToCalicutKm} km
                    </option>
                  ))}
                </select>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-[#E8E2D6] bg-[#FAF8F4] px-3.5 py-2 flex items-center justify-between">
                    <span className="text-xs text-[#6B7875]">{t('howManyPax')}</span>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        aria-label="Decrease guests"
                        onClick={() => setPax((p) => Math.max(1, p - 1))}
                        className="text-[#0A3D39] hover:opacity-70"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="text-sm font-bold tabular-nums w-6 text-center">
                        {pax}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase guests"
                        onClick={() => setPax((p) => Math.min(55, p + 1))}
                        className="text-[#0A3D39] hover:opacity-70"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#E8E2D6] bg-[#FAF8F4] px-3.5 py-2 flex items-center justify-between">
                    <span className="text-xs text-[#6B7875]">{t('howManyDays')}</span>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        aria-label="Decrease days"
                        onClick={() => setDays((d) => Math.max(1, d - 1))}
                        className="text-[#0A3D39] hover:opacity-70"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="text-sm font-bold tabular-nums w-7 text-center">
                        {days}D
                      </span>
                      <button
                        type="button"
                        aria-label="Increase days"
                        onClick={() => setDays((d) => Math.min(7, d + 1))}
                        className="text-[#0A3D39] hover:opacity-70"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E8E2D6] flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-[#6B7875] truncate">
                    {pick(quickEstimate.vehicle.name)} ·{' '}
                    {days > 1
                      ? `${days - 1}N ${locale === 'ml' ? 'സ്റ്റേ' : 'Stay'}`
                      : locale === 'ml'
                        ? 'ഡേ ട്രിപ്പ്'
                        : 'Day Trip'}
                  </p>
                  <p className="text-lg font-bold text-[#0A3D39] tabular-nums">
                    {formatINR(quickEstimate.pricing.perPersonCost)}{' '}
                    <span className="text-xs font-normal text-[#6B7875]">
                      / {t('perPerson')}
                    </span>
                  </p>
                </div>

                <Link
                  href={plannerHref}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0A3D39] hover:bg-[#072B28] text-white px-5 py-2.5 text-xs font-semibold transition"
                >
                  <span>{t('launchPlanner')}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Editorial Photo Collage */}
          <div className="lg:col-span-6 grid grid-cols-12 gap-3">
            <div className="col-span-12 relative h-60 sm:h-72 rounded-3xl overflow-hidden border border-[#E8E2D6]">
              <Image
                src="/images/calicut-beach.jpg"
                alt="Kozhikode Beach Sunset"
                fill
                priority
                className="object-cover"
              />
            </div>
            <div className="col-span-6 relative h-36 sm:h-40 rounded-3xl overflow-hidden border border-[#E8E2D6]">
              <Image
                src="/images/beypore-uru.jpg"
                alt="Beypore Uru Heritage"
                fill
                className="object-cover"
              />
            </div>
            <div className="col-span-6 relative h-36 sm:h-40 rounded-3xl overflow-hidden border border-[#E8E2D6]">
              <Image
                src="/images/malabar-food.jpg"
                alt="Kozhikode Malabar Cuisine"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </section>

        {/* Curated Journeys */}
        <section className="space-y-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xl font-bold tracking-tight text-[#161E1D]">
              {t('readyPackages')}
            </h2>
            <span className="text-xs text-[#6B7875]">
              {locale === 'ml' ? 'ഭക്ഷണം + താമസം' : 'All-inclusive packages'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  className="group rounded-3xl bg-white border border-[#E8E2D6] hover:border-[#0A3D39] overflow-hidden transition flex items-stretch"
                >
                  <div className="relative w-32 sm:w-40 shrink-0">
                    <Image
                      src={pkg.image}
                      alt={pick(pkg.title)}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="p-4 sm:p-5 flex-1 min-w-0 flex flex-col justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold text-[#C28E3A]">
                        {pick(pkg.badge)} · {pkg.days}D/{pkg.nights}N
                      </span>
                      <h3 className="text-base font-bold text-[#161E1D] mt-0.5 truncate group-hover:text-[#0A3D39] transition">
                        {pick(pkg.title)}
                      </h3>
                      <p className="text-xs text-[#6B7875] mt-1 line-clamp-1">
                        {pick(pkg.subtitle)}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-sm font-bold text-[#0A3D39] tabular-nums">
                        {formatINR(price.perPersonCost)}{' '}
                        <span className="text-xs font-normal text-[#6B7875]">
                          / {t('perPerson')}
                        </span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-[#6B7875] group-hover:text-[#0A3D39] transition" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Fleet — Bike to Bus */}
        <section className="space-y-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xl font-bold tracking-tight text-[#161E1D]">
              {t('fleetPreviewTitle')}
            </h2>
            <span className="text-xs text-[#6B7875]">
              {locale === 'ml' ? 'കേരള പിക്കപ്പ്' : 'Doorstep pickup'}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {catalog.vehicles
              .filter((v) => v.available)
              .map((veh) => (
                <Link
                  key={veh.id}
                  href={`/planner?vehicle=${veh.id}&pax=${veh.minPax}`}
                  className="rounded-2xl bg-white border border-[#E8E2D6] hover:border-[#0A3D39] p-4 transition flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center justify-between">
                    <VehicleCategoryIcon
                      category={veh.category}
                      className="h-5 w-5 text-[#0A3D39]"
                    />
                    <span className="text-[11px] text-[#6B7875]">
                      {veh.minPax}–{veh.maxPax} {locale === 'ml' ? 'പേർ' : 'pax'}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#161E1D] leading-snug">
                      {pick(veh.name)}
                    </p>
                    <p className="text-xs font-semibold text-[#0A3D39] mt-1 tabular-nums">
                      {formatINR(veh.basePerDay)}/{locale === 'ml' ? 'ദിവസം' : 'day'}
                    </p>
                  </div>
                </Link>
              ))}
          </div>
        </section>

        {/* Calicut Highlights */}
        <section className="space-y-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xl font-bold tracking-tight text-[#161E1D]">
              {t('topSpotsTitle')}
            </h2>
            <Link
              href="/planner"
              className="text-xs font-semibold text-[#0A3D39] hover:underline"
            >
              {t('launchPlanner')} →
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {catalog.spots
              .filter((s) => s.active)
              .slice(0, 4)
              .map((spot) => (
                <div
                  key={spot.id}
                  className="rounded-3xl bg-white border border-[#E8E2D6] overflow-hidden"
                >
                  <div className="relative h-36 w-full">
                    <Image
                      src={spot.image}
                      alt={pick(spot.name)}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="p-4 space-y-1">
                    <p className="text-sm font-bold text-[#161E1D] truncate">
                      {pick(spot.name)}
                    </p>
                    <p className="text-xs text-[#6B7875] truncate">
                      {pick(spot.area)} · {spot.durationHours}h
                    </p>
                  </div>
                </div>
              ))}
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
