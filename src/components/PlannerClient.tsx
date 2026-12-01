'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, Minus, Plus } from 'lucide-react';
import { upsertLocalBooking } from '@/lib/client-cache';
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
import type {
  Booking,
  BookingAddons,
  CatalogResponse,
  DietPreference,
  TripTypeId,
} from '@/lib/types';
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

function getDefaultDateString() {
  const dt = new Date();
  dt.setDate(dt.getDate() + 3);
  return dt.toISOString().split('T')[0];
}

interface InitialPlannerConfig {
  tripType: TripTypeId;
  travelersCount: number;
  originId: string;
  pickupPoint: string;
  dropPoint: string;
  days: number;
  nights: number;
  vehicleId: string;
  vehicleUnits: number;
  foodPlanId: string;
  stayId: string;
  spotIds: string[];
  addons: BookingAddons;
}

function getInitialPlannerConfig(searchParams: URLSearchParams): InitialPlannerConfig {
  const pkgParam = searchParams.get('pkg');
  if (pkgParam) {
    const pkg = SIGNATURE_PACKAGES.find((p) => p.id === pkgParam);
    if (pkg) {
      const orig = KERALA_ORIGINS.find((o) => o.id === pkg.originId);
      const hub = orig?.popularPickupPoints[0]?.en || 'City Centre';
      return {
        tripType: pkg.tripType,
        travelersCount: pkg.travelersCount,
        originId: pkg.originId,
        pickupPoint: hub,
        dropPoint: hub,
        days: pkg.days,
        nights: pkg.nights,
        vehicleId: pkg.vehicleId,
        vehicleUnits: pkg.vehicleUnits,
        foodPlanId: pkg.foodPlanId,
        stayId: pkg.stayId,
        spotIds: pkg.spotIds,
        addons: {
          tourGuide: false,
          photography: false,
          campfire: false,
          campusLetter: pkg.tripType === 'campus',
          gstInvoice: pkg.tripType === 'corporate',
        },
      };
    }
  }

  const tpParam = searchParams.get('tripType') as TripTypeId | null;
  const originParam = searchParams.get('origin');
  const paxParam = searchParams.get('pax');
  const daysParam = searchParams.get('days');
  const vehParam = searchParams.get('vehicle');

  const tripType: TripTypeId =
    tpParam && TRIP_TYPES.some((tItem) => tItem.id === tpParam) ? tpParam : 'family';
  const defaultPax =
    TRIP_TYPES.find((tItem) => tItem.id === tripType)?.defaultPax ?? 4;
  const travelersCount = paxParam
    ? Math.min(55, Math.max(1, Number(paxParam) || 1))
    : defaultPax;
  const days = daysParam ? Math.min(7, Math.max(1, Number(daysParam) || 2)) : 2;
  const nights = Math.max(0, days - 1);

  const originId =
    originParam && KERALA_ORIGINS.some((o) => o.id === originParam)
      ? originParam
      : 'ernakulam';
  const originObj = KERALA_ORIGINS.find((o) => o.id === originId) || KERALA_ORIGINS[0];
  const hub = originObj.popularPickupPoints[0]?.en || 'City Centre';

  const vehicle =
    vehParam && INITIAL_DB.vehicles.some((v) => v.id === vehParam)
      ? INITIAL_DB.vehicles.find((v) => v.id === vehParam)!
      : getRecommendedVehicle(INITIAL_DB.vehicles, travelersCount, tripType);

  const foodPlan =
    INITIAL_DB.foodPlans.find((f) => f.available && f.idealFor.includes(tripType)) ||
    INITIAL_DB.foodPlans[0];

  const stay =
    nights === 0
      ? INITIAL_DB.stays[0]
      : INITIAL_DB.stays.find(
          (s) => s.available && s.tier !== 'daypass' && s.idealFor.includes(tripType),
        ) || INITIAL_DB.stays[2];

  return {
    tripType,
    travelersCount,
    originId,
    pickupPoint: hub,
    dropPoint: hub,
    days,
    nights,
    vehicleId: vehicle.id,
    vehicleUnits: getEffectiveVehicleUnits(vehicle, travelersCount, 1),
    foodPlanId: foodPlan.id,
    stayId: stay.id,
    spotIds: ['spot-beach', 'spot-beypore', 'spot-smstreet', 'spot-thusharagiri'],
    addons: {
      tourGuide: false,
      photography: false,
      campfire: false,
      campusLetter: tripType === 'campus',
      gstInvoice: tripType === 'corporate',
    },
  };
}

export function PlannerClient() {
  const { t, pick, locale } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [initialConfig] = useState<InitialPlannerConfig>(() =>
    getInitialPlannerConfig(searchParams),
  );

  const [catalog, setCatalog] = useState<CatalogResponse>(DEFAULT_CATALOG);
  const [step, setStep] = useState<number>(1);

  const [tripType, setTripType] = useState<TripTypeId>(initialConfig.tripType);
  const [travelersCount, setTravelersCount] = useState<number>(initialConfig.travelersCount);
  const [originId, setOriginId] = useState<string>(initialConfig.originId);
  const [pickupPoint, setPickupPoint] = useState<string>(initialConfig.pickupPoint);
  const [sameReturnDrop, setSameReturnDrop] = useState<boolean>(true);
  const [dropPoint, setDropPoint] = useState<string>(initialConfig.dropPoint);
  const [startDate, setStartDate] = useState<string>(getDefaultDateString);
  const [pickupTime, setPickupTime] = useState<string>('06:00');
  const [days, setDays] = useState<number>(initialConfig.days);
  const [nights, setNights] = useState<number>(initialConfig.nights);

  const [vehicleId, setVehicleId] = useState<string>(initialConfig.vehicleId);
  const [vehicleUnits, setVehicleUnits] = useState<number>(initialConfig.vehicleUnits);
  const [foodPlanId, setFoodPlanId] = useState<string>(initialConfig.foodPlanId);
  const [dietPreference, setDietPreference] = useState<DietPreference>('mixed');
  const [stayId, setStayId] = useState<string>(initialConfig.stayId);
  const [spotIds, setSpotIds] = useState<string[]>(initialConfig.spotIds);
  const [addons, setAddons] = useState<BookingAddons>(initialConfig.addons);

  const [contactName, setContactName] = useState<string>('');
  const [contactPhone, setContactPhone] = useState<string>('');
  const [organizationName, setOrganizationName] = useState<string>('');
  const [specialNotes, setSpecialNotes] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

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

  const selectedOrigin = useMemo(
    () => catalog.origins.find((o) => o.id === originId) || catalog.origins[0],
    [catalog.origins, originId],
  );
  const selectedVehicle = useMemo(
    () => catalog.vehicles.find((v) => v.id === vehicleId) || catalog.vehicles[0],
    [catalog.vehicles, vehicleId],
  );
  const recommendedVehicle = useMemo(
    () => getRecommendedVehicle(catalog.vehicles, travelersCount, tripType),
    [catalog.vehicles, travelersCount, tripType],
  );
  const selectedFoodPlan = useMemo(
    () => catalog.foodPlans.find((f) => f.id === foodPlanId) || catalog.foodPlans[0],
    [catalog.foodPlans, foodPlanId],
  );
  const selectedStay = useMemo(
    () => catalog.stays.find((s) => s.id === stayId) || catalog.stays[0],
    [catalog.stays, stayId],
  );
  const selectedSpots = useMemo(
    () => catalog.spots.filter((s) => spotIds.includes(s.id)),
    [catalog.spots, spotIds],
  );
  const effectiveUnits = useMemo(
    () => getEffectiveVehicleUnits(selectedVehicle, travelersCount, vehicleUnits),
    [selectedVehicle, travelersCount, vehicleUnits],
  );

  const pricing = useMemo(
    () =>
      calculatePackagePricing({
        tripType,
        travelersCount,
        origin: selectedOrigin,
        days,
        nights,
        vehicle: selectedVehicle,
        vehicleUnits: effectiveUnits,
        foodPlan: selectedFoodPlan,
        stay: selectedStay,
        selectedSpots,
        addons,
      }),
    [
      tripType,
      travelersCount,
      selectedOrigin,
      days,
      nights,
      selectedVehicle,
      effectiveUnits,
      selectedFoodPlan,
      selectedStay,
      selectedSpots,
      addons,
    ],
  );

  const handleTripTypeChange = (nextId: TripTypeId) => {
    setTripType(nextId);
    const meta = catalog.tripTypes.find((item) => item.id === nextId);
    if (meta) {
      setTravelersCount(meta.defaultPax);
      const rec = getRecommendedVehicle(catalog.vehicles, meta.defaultPax, nextId);
      setVehicleId(rec.id);
      setVehicleUnits(getEffectiveVehicleUnits(rec, meta.defaultPax, 1));
      const recFood =
        catalog.foodPlans.find((f) => f.available && f.idealFor.includes(nextId)) ||
        catalog.foodPlans[0];
      setFoodPlanId(recFood.id);
      if (nights > 0) {
        const recStay =
          catalog.stays.find(
            (s) => s.available && s.tier !== 'daypass' && s.idealFor.includes(nextId),
          ) || catalog.stays[2];
        setStayId(recStay.id);
      }
      setAddons((prev) => ({
        ...prev,
        campusLetter: nextId === 'campus',
        gstInvoice: nextId === 'corporate',
      }));
    }
  };

  const handlePaxChange = (nextPax: number) => {
    const clamped = Math.min(55, Math.max(1, nextPax));
    setTravelersCount(clamped);
    if (!selectedVehicle.supportsMultiUnit && clamped > selectedVehicle.maxPax) {
      const rec = getRecommendedVehicle(catalog.vehicles, clamped, tripType);
      setVehicleId(rec.id);
      setVehicleUnits(1);
    } else if (selectedVehicle.supportsMultiUnit) {
      setVehicleUnits(Math.ceil(clamped / selectedVehicle.maxPax));
    }
  };

  const handleDaysChange = (nextDays: number) => {
    const clampedDays = Math.min(7, Math.max(1, nextDays));
    setDays(clampedDays);
    const nextNights = Math.max(0, clampedDays - 1);
    setNights(nextNights);
    if (nextNights === 0) {
      setStayId('stay-daypass');
    } else if (stayId === 'stay-daypass') {
      const recStay =
        catalog.stays.find(
          (s) => s.available && s.tier !== 'daypass' && s.idealFor.includes(tripType),
        ) || catalog.stays[2];
      setStayId(recStay.id);
    }
  };

  const handleOriginChange = (nextOriginId: string) => {
    setOriginId(nextOriginId);
    const orig = catalog.origins.find((o) => o.id === nextOriginId);
    if (orig?.popularPickupPoints[0]) {
      setPickupPoint(orig.popularPickupPoints[0].en);
      if (sameReturnDrop) setDropPoint(orig.popularPickupPoints[0].en);
    }
  };

  const toggleSpot = (id: string) => {
    setSpotIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSubmitBooking = async () => {
    setErrorMsg('');
    if (!contactName.trim() || contactPhone.replace(/\D/g, '').length < 7) {
      setErrorMsg(
        locale === 'ml'
          ? 'ദയവായി ശരിയായ പേരും ഫോൺ നമ്പറും നൽകുക.'
          : 'Please enter a valid contact name and mobile number.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tripType,
          travelersCount,
          originId,
          pickupPoint,
          dropPoint: sameReturnDrop ? pickupPoint : dropPoint || pickupPoint,
          startDate,
          pickupTime,
          days,
          nights,
          vehicleId: selectedVehicle.id,
          vehicleUnits: effectiveUnits,
          foodPlanId: selectedFoodPlan.id,
          dietPreference,
          stayId: nights === 0 ? 'stay-daypass' : selectedStay.id,
          spotIds,
          addons,
          contactName,
          contactPhone,
          organizationName,
          specialNotes,
        }),
      });

      const data = (await res.json()) as { booking?: Booking; error?: string };
      if (!res.ok || !data.booking) {
        setErrorMsg(data.error || 'Booking failed. Please check your details.');
        return;
      }
      upsertLocalBooking(data.booking);
      router.push(`/trips?booked=${data.booking.id}`);
    } catch {
      setErrorMsg(
        locale === 'ml'
          ? 'നെറ്റ്‌വർക്ക് പിശക്. വീണ്ടും ശ്രമിക്കുക.'
          : 'Network error while reserving package.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const steps = [
    { num: 1, label: t('stepRoute') },
    { num: 2, label: t('stepVehicle') },
    { num: 3, label: t('stepFoodStay') },
    { num: 4, label: t('stepConfirm') },
  ];

  return (
    <SiteShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200 pb-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900">
              {locale === 'ml' ? 'നിങ്ങളുടെ കോഴിക്കോട് യാത്ര' : 'Build your Kozhikode trip'}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1">
              {selectedOrigin.name[locale]} → Kozhikode · {travelersCount}{' '}
              {locale === 'ml' ? 'പേർ' : 'travelers'} · {days}D/{nights}N
            </p>
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {steps.map((s) => {
              const current = s.num === step;
              const done = s.num < step;
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => setStep(s.num)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                    current
                      ? 'bg-[#113932] text-white'
                      : done
                        ? 'bg-zinc-100 text-zinc-900'
                        : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pb-20 lg:pb-0">
          <div className="lg:col-span-8 space-y-6">
            {step === 1 && (
              <div className="space-y-8">
                <section className="space-y-4">
                  <h2 className="text-sm font-semibold text-zinc-900">
                    {t('tripProfile')}
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {catalog.tripTypes.map((tp) => {
                      const active = tp.id === tripType;
                      return (
                        <button
                          key={tp.id}
                          type="button"
                          onClick={() => handleTripTypeChange(tp.id)}
                          className={`px-4 py-2 rounded-lg text-xs font-semibold border transition ${
                            active
                              ? 'bg-zinc-900 text-white border-zinc-900'
                              : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-400'
                          }`}
                        >
                          {pick(tp.name)}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <span className="text-sm text-zinc-700">
                      {t('howManyPax')}:{' '}
                      <strong className="text-zinc-900">{travelersCount}</strong>
                    </span>
                    <div className="flex flex-wrap gap-1.5 items-center">
                      {[1, 2, 4, 6, 15, 36, 50].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => handlePaxChange(preset)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                            travelersCount === preset
                              ? 'bg-zinc-900 text-white border-zinc-900'
                              : 'bg-white text-zinc-600 border-zinc-200'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => handlePaxChange(travelersCount - 1)}
                        className="h-8 w-8 rounded-lg border border-zinc-200 flex items-center justify-center ml-1"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePaxChange(travelersCount + 1)}
                        className="h-8 w-8 rounded-lg border border-zinc-200 flex items-center justify-center"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </section>

                <hr className="border-zinc-200" />

                <section className="space-y-4">
                  <h2 className="text-sm font-semibold text-zinc-900">
                    {t('comingFrom')}
                  </h2>
                  <select
                    value={originId}
                    onChange={(e) => handleOriginChange(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#113932]"
                  >
                    {catalog.origins.map((origin) => (
                      <option key={origin.id} value={origin.id}>
                        {pick(origin.name)} ({origin.distanceToCalicutKm} km · {origin.driveHours})
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    value={pickupPoint}
                    onChange={(e) => {
                      setPickupPoint(e.target.value);
                      if (sameReturnDrop) setDropPoint(e.target.value);
                    }}
                    placeholder={t('pickupAddressLabel')}
                    className="w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm"
                  />

                  <label className="inline-flex items-center gap-2 text-xs text-zinc-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sameReturnDrop}
                      onChange={(e) => {
                        setSameReturnDrop(e.target.checked);
                        if (e.target.checked) setDropPoint(pickupPoint);
                      }}
                      className="h-4 w-4 accent-[#113932]"
                    />
                    <span>{t('sameAsPickup')}</span>
                  </label>

                  {!sameReturnDrop ? (
                    <input
                      type="text"
                      value={dropPoint}
                      onChange={(e) => setDropPoint(e.target.value)}
                      placeholder={t('dropAddressLabel')}
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm"
                    />
                  ) : null}

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                    <div>
                      <label className="block text-[11px] text-zinc-500 mb-1">
                        {t('startDateLabel')}
                      </label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-xs font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-500 mb-1">
                        {t('pickupTimeLabel')}
                      </label>
                      <input
                        type="time"
                        value={pickupTime}
                        onChange={(e) => setPickupTime(e.target.value)}
                        className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-xs font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-500 mb-1">
                        {t('howManyDays')}
                      </label>
                      <div className="flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2">
                        <button type="button" onClick={() => handleDaysChange(days - 1)}>
                          −
                        </button>
                        <strong className="text-xs">{days}D</strong>
                        <button type="button" onClick={() => handleDaysChange(days + 1)}>
                          +
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-500 mb-1">
                        {t('nightsLabel')}
                      </label>
                      <div className="flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2">
                        <button
                          type="button"
                          onClick={() => {
                            const n = Math.max(0, nights - 1);
                            setNights(n);
                            if (n === 0) setStayId('stay-daypass');
                          }}
                        >
                          −
                        </button>
                        <strong className="text-xs">{nights}N</strong>
                        <button
                          type="button"
                          onClick={() => {
                            const n = Math.min(days, nights + 1);
                            setNights(n);
                            if (n > 0 && stayId === 'stay-daypass') {
                              setStayId('stay-homestay');
                            }
                          }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {step === 2 && (
              <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-2xl overflow-hidden bg-white">
                {catalog.vehicles
                  .filter((v) => v.available)
                  .map((veh) => {
                    const isSelected = veh.id === selectedVehicle.id;
                    const isRec = veh.id === recommendedVehicle.id;
                    const unitsNeeded = getEffectiveVehicleUnits(
                      veh,
                      travelersCount,
                      isSelected ? vehicleUnits : 1,
                    );
                    const estVehicleCost =
                      (selectedOrigin.distanceToCalicutKm * 2 * veh.ratePerKm +
                        days * veh.basePerDay +
                        days * 85 * veh.ratePerKm) *
                      unitsNeeded;

                    return (
                      <div
                        key={veh.id}
                        onClick={() => {
                          setVehicleId(veh.id);
                          setVehicleUnits(
                            getEffectiveVehicleUnits(veh, travelersCount, 1),
                          );
                        }}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            setVehicleId(veh.id);
                            setVehicleUnits(
                              getEffectiveVehicleUnits(veh, travelersCount, 1),
                            );
                          }
                        }}
                        className={`p-5 cursor-pointer transition space-y-3 ${
                          isSelected
                            ? 'bg-emerald-50/40 border-l-4 border-l-[#113932]'
                            : 'hover:bg-zinc-50'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-3.5">
                            <VehicleCategoryIcon
                              category={veh.category}
                              className="h-5 w-5 text-[#113932] mt-0.5 shrink-0"
                            />
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-sm font-semibold text-zinc-900">
                                  {pick(veh.name)}
                                </h3>
                                {isRec ? (
                                  <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-900">
                                    {t('recommendedBadge')}
                                  </span>
                                ) : null}
                              </div>
                              <p className="text-xs text-zinc-500 mt-0.5">
                                {veh.modelExample} · {veh.minPax}–{veh.maxPax} pax ·{' '}
                                {veh.ac ? 'AC' : 'Open'}
                              </p>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-sm font-semibold text-zinc-900 tabular-nums">
                              {formatINR(estVehicleCost)}
                            </p>
                            <p className="text-xs text-zinc-500">
                              {unitsNeeded > 1 ? `${unitsNeeded} units` : '1 unit'}
                            </p>
                          </div>
                        </div>

                        {isSelected && veh.supportsMultiUnit ? (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="pt-3 border-t border-zinc-200 flex items-center justify-between"
                          >
                            <span className="text-xs font-medium text-zinc-700">
                              {t('unitsLabel')}
                            </span>
                            <div className="flex items-center gap-2.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setVehicleUnits(
                                    Math.max(
                                      Math.ceil(travelersCount / veh.maxPax),
                                      effectiveUnits - 1,
                                    ),
                                  )
                                }
                                className="h-7 w-7 rounded-lg border border-zinc-200 bg-white flex items-center justify-center"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="text-sm font-semibold">
                                {effectiveUnits}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setVehicleUnits(
                                    Math.min(travelersCount, effectiveUnits + 1),
                                  )
                                }
                                className="h-7 w-7 rounded-lg border border-zinc-200 bg-white flex items-center justify-center"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-8">
                <section className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-zinc-900">
                      {t('foodLine')} ({travelersCount} × {days}D)
                    </h2>
                    <div className="flex gap-1.5">
                      {(
                        [
                          ['mixed', 'Mixed'],
                          ['non-veg', 'Non-Veg'],
                          ['veg', 'Pure Veg'],
                          ['jain', 'Jain'],
                        ] as const
                      ).map(([k, lbl]) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => setDietPreference(k)}
                          className={`px-3 py-1 rounded-lg text-xs font-medium border ${
                            dietPreference === k
                              ? 'bg-zinc-900 text-white border-zinc-900'
                              : 'bg-white text-zinc-600 border-zinc-200'
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-2xl overflow-hidden bg-white">
                    {catalog.foodPlans
                      .filter((f) => f.available)
                      .map((plan) => {
                        const active = plan.id === selectedFoodPlan.id;
                        const total =
                          plan.pricePerPersonPerDay * travelersCount * days;
                        return (
                          <button
                            key={plan.id}
                            type="button"
                            onClick={() => setFoodPlanId(plan.id)}
                            className={`w-full text-left p-4 transition flex items-center justify-between gap-3 ${
                              active
                                ? 'bg-emerald-50/40 border-l-4 border-l-[#113932]'
                                : 'hover:bg-zinc-50'
                            }`}
                          >
                            <div>
                              <p className="text-sm font-semibold text-zinc-900">
                                {pick(plan.name)}
                              </p>
                              <p className="text-xs text-zinc-500 mt-0.5">
                                {pick(plan.subtitle)}
                              </p>
                            </div>
                            <span className="text-sm font-semibold text-zinc-900 tabular-nums shrink-0">
                              {formatINR(total)}
                            </span>
                          </button>
                        );
                      })}
                  </div>
                </section>

                <section className="space-y-3">
                  <h2 className="text-sm font-semibold text-zinc-900">
                    {t('stayLine')} · {nights}N
                  </h2>
                  <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-2xl overflow-hidden bg-white">
                    {catalog.stays
                      .filter(
                        (s) =>
                          s.available &&
                          (nights === 0 ? s.tier === 'daypass' : s.tier !== 'daypass'),
                      )
                      .map((stay) => {
                        const active = stay.id === selectedStay.id;
                        const roomsNeeded =
                          nights === 0 || stay.tier === 'daypass'
                            ? 0
                            : Math.max(1, Math.ceil(travelersCount / stay.capacityPerRoom));
                        const stayTotal =
                          roomsNeeded * nights * stay.pricePerRoomPerNight;
                        return (
                          <button
                            key={stay.id}
                            type="button"
                            onClick={() => setStayId(stay.id)}
                            className={`w-full text-left p-4 transition flex items-center justify-between gap-3 ${
                              active
                                ? 'bg-emerald-50/40 border-l-4 border-l-[#113932]'
                                : 'hover:bg-zinc-50'
                            }`}
                          >
                            <div>
                              <p className="text-sm font-semibold text-zinc-900">
                                {pick(stay.name)}
                              </p>
                              <p className="text-xs text-zinc-500 mt-0.5">
                                {pick(stay.area)} · ★ {stay.rating}
                                {roomsNeeded > 0 ? ` · ${roomsNeeded} rooms` : ''}
                              </p>
                            </div>
                            <span className="text-sm font-semibold text-zinc-900 tabular-nums shrink-0">
                              {formatINR(stayTotal)}
                            </span>
                          </button>
                        );
                      })}
                  </div>
                </section>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-8">
                <section className="space-y-3">
                  <h2 className="text-sm font-semibold text-zinc-900">
                    {t('topSpotsTitle')}
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {catalog.spots
                      .filter((s) => s.active)
                      .map((spot) => {
                        const checked = spotIds.includes(spot.id);
                        return (
                          <button
                            key={spot.id}
                            type="button"
                            onClick={() => toggleSpot(spot.id)}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium border transition ${
                              checked
                                ? 'bg-zinc-900 text-white border-zinc-900'
                                : 'bg-white text-zinc-600 border-zinc-200'
                            }`}
                          >
                            {checked ? <Check className="h-3 w-3" /> : null}
                            <span>{pick(spot.name)}</span>
                          </button>
                        );
                      })}
                  </div>

                  <div className="flex flex-wrap gap-4 pt-2 text-xs text-zinc-700">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={addons.tourGuide}
                        onChange={(e) =>
                          setAddons((p) => ({ ...p, tourGuide: e.target.checked }))
                        }
                        className="accent-[#113932]"
                      />
                      <span>Local Guide (₹1,200/d)</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={addons.photography}
                        onChange={(e) =>
                          setAddons((p) => ({ ...p, photography: e.target.checked }))
                        }
                        className="accent-[#113932]"
                      />
                      <span>Photography (₹1,800/d)</span>
                    </label>
                    {nights > 0 ? (
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={addons.campfire}
                          onChange={(e) =>
                            setAddons((p) => ({ ...p, campfire: e.target.checked }))
                          }
                          className="accent-[#113932]"
                        />
                        <span>Campfire (₹1,500)</span>
                      </label>
                    ) : null}
                  </div>
                </section>

                <hr className="border-zinc-200" />

                <section className="space-y-3">
                  <h2 className="text-sm font-semibold text-zinc-900">
                    {t('contactDetails')}
                  </h2>
                  <input
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder={`${t('fullName')} *`}
                    className="w-full rounded-lg border border-zinc-200 px-3.5 py-2.5 text-sm"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="tel"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder={`${t('phoneNumber')} *`}
                      className="rounded-lg border border-zinc-200 px-3.5 py-2.5 text-sm"
                    />
                    <input
                      type="text"
                      value={organizationName}
                      onChange={(e) => setOrganizationName(e.target.value)}
                      placeholder={t('orgName')}
                      className="rounded-lg border border-zinc-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <input
                    type="text"
                    value={specialNotes}
                    onChange={(e) => setSpecialNotes(e.target.value)}
                    placeholder={t('specialNotes')}
                    className="w-full rounded-lg border border-zinc-200 px-3.5 py-2.5 text-sm"
                  />
                </section>

                {errorMsg ? (
                  <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs font-medium text-rose-800 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                ) : null}
              </div>
            )}
          </div>

          {/* Right Sticky Estimate Box */}
          <aside className="lg:col-span-4 rounded-2xl bg-[#F7F5F0] border border-zinc-200/80 p-5 space-y-4 lg:sticky lg:top-24">
            <h2 className="text-sm font-semibold text-zinc-900">
              {t('priceSummary')}
            </h2>

            <div className="space-y-2 text-xs border-y border-zinc-200 py-3.5">
              <div className="flex justify-between">
                <span className="text-zinc-600">
                  {t('pickupDropLine')} ({pricing.roundTripKm} km)
                </span>
                <span className="font-semibold tabular-nums">
                  {formatINR(pricing.pickupDropCost)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-600">
                  {t('localTravelLine')} ({days}D)
                </span>
                <span className="font-semibold tabular-nums">
                  {formatINR(pricing.localTravelCost)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-600">
                  {t('foodLine')} ({travelersCount} × {days}D)
                </span>
                <span className="font-semibold tabular-nums">
                  {formatINR(pricing.foodCost)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-600">
                  {t('stayLine')} ({pricing.roomsCount} rooms × {nights}N)
                </span>
                <span className="font-semibold tabular-nums">
                  {formatINR(pricing.stayCost)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-600">{t('spotsLine')}</span>
                <span className="font-semibold tabular-nums">
                  {formatINR(pricing.spotsCost + pricing.addonsCost)}
                </span>
              </div>
              {pricing.groupDiscount > 0 ? (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>{t('discountLine')}</span>
                  <span>−{formatINR(pricing.groupDiscount)}</span>
                </div>
              ) : null}
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-xs font-medium text-zinc-600">
                {t('totalPackage')}
              </span>
              <div className="text-right">
                <p className="text-2xl font-bold text-zinc-900 tabular-nums">
                  {formatINR(pricing.totalCost)}
                </p>
                <p className="text-xs text-zinc-500 tabular-nums">
                  {formatINR(pricing.perPersonCost)} / {t('perPerson')}
                </p>
              </div>
            </div>

            <div className="hidden lg:flex gap-2 pt-1">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.max(1, s - 1))}
                  className="rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-xs font-semibold"
                >
                  {t('prevStep')}
                </button>
              ) : null}
              {step < 4 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(4, s + 1))}
                  className="flex-1 rounded-lg bg-[#113932] hover:bg-[#0B2823] text-white py-2.5 text-xs font-semibold"
                >
                  {t('nextStep')} →
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmitBooking}
                  className="flex-1 rounded-lg bg-[#113932] hover:bg-[#0B2823] text-white py-2.5 text-xs font-semibold disabled:opacity-60"
                >
                  {submitting ? 'Booking...' : t('confirmBookingBtn')}
                </button>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile Sticky Bottom Bar */}
      <div className="lg:hidden fixed bottom-15 inset-x-0 z-30 bg-white border-t border-zinc-200 px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] text-zinc-500">
            {travelersCount} pax · {days}D/{nights}N
          </p>
          <p className="text-base font-bold text-zinc-900 tabular-nums">
            {formatINR(pricing.totalCost)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="rounded-lg border border-zinc-200 px-3 py-2 text-xs font-semibold"
            >
              {t('prevStep')}
            </button>
          ) : null}
          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(4, s + 1))}
              className="rounded-lg bg-[#113932] text-white px-4 py-2 text-xs font-semibold"
            >
              {t('nextStep')} →
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmitBooking}
              className="rounded-lg bg-[#113932] text-white px-4 py-2 text-xs font-semibold disabled:opacity-60"
            >
              {submitting ? 'Booking...' : t('confirmBookingBtn')}
            </button>
          )}
        </div>
      </div>
    </SiteShell>
  );
}
