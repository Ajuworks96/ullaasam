'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Search } from 'lucide-react';
import {
  mergeServerAndLocalBookings,
  upsertLocalBooking,
} from '@/lib/client-cache';
import { formatINR } from '@/lib/pricing';
import { INITIAL_DB, KERALA_ORIGINS, TRIP_TYPES } from '@/lib/seed-data';
import type { Booking, CatalogResponse } from '@/lib/types';
import { useLanguage } from './LanguageProvider';
import { SiteShell } from './SiteShell';
import { BookingStatusBadge } from './TripIcons';

export function TripsClient() {
  const { t, pick, locale } = useLanguage();
  const searchParams = useSearchParams();
  const newlyBookedId = searchParams.get('booked');

  const [bookings, setBookings] = useState<Booking[]>(INITIAL_DB.bookings);
  const [catalog, setCatalog] = useState<CatalogResponse>({
    tripTypes: TRIP_TYPES,
    origins: KERALA_ORIGINS,
    vehicles: INITIAL_DB.vehicles,
    foodPlans: INITIAL_DB.foodPlans,
    stays: INITIAL_DB.stays,
    spots: INITIAL_DB.spots,
    signaturePackages: [],
  });
  const [query, setQuery] = useState('');

  const fetchLatest = useCallback(async () => {
    const [bookRes, catRes] = await Promise.all([
      fetch('/api/bookings'),
      fetch('/api/catalog'),
    ]);
    const serverBookings = bookRes.ok
      ? ((await bookRes.json()) as { bookings: Booking[] }).bookings || []
      : [];
    const merged = mergeServerAndLocalBookings(serverBookings);
    const catalogData = catRes.ok ? ((await catRes.json()) as CatalogResponse) : null;
    return { merged, catalogData };
  }, []);

  useEffect(() => {
    let active = true;
    fetchLatest()
      .then(({ merged, catalogData }) => {
        if (!active) return;
        setBookings(merged);
        if (catalogData) setCatalog(catalogData);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [fetchLatest]);

  const handleCancel = async (booking: Booking) => {
    const updatedLocal: Booking = {
      ...booking,
      status: 'cancelled',
      updatedAt: new Date().toISOString(),
    };
    upsertLocalBooking(updatedLocal);
    setBookings((prev) => prev.map((b) => (b.id === booking.id ? updatedLocal : b)));

    await fetch(`/api/bookings/${booking.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'cancelled' }),
    }).catch(() => undefined);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter((b) => {
      if (!q) return true;
      return (
        b.id.toLowerCase().includes(q) ||
        b.contactName.toLowerCase().includes(q) ||
        b.pickupPoint.toLowerCase().includes(q) ||
        b.organizationName.toLowerCase().includes(q)
      );
    });
  }, [bookings, query]);

  return (
    <SiteShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900">
              {t('tripsTitle')}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1">
              {locale === 'ml'
                ? 'ബോർഡിംഗ് OTP, ഡ്രൈവർ വിവരങ്ങൾ & പാക്കേജ് പാസ്'
                : 'Boarding OTP, assigned driver & complete trip details'}
            </p>
          </div>
          <Link
            href="/planner"
            className="rounded-lg bg-[#113932] px-4 py-2 text-xs font-semibold text-white"
          >
            {locale === 'ml' ? 'പുതിയ യാത്ര' : 'Plan Another Trip'}
          </Link>
        </div>

        {newlyBookedId ? (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-center gap-3 text-xs text-emerald-950">
            <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />
            <span>
              <strong>{newlyBookedId}</strong> —{' '}
              {locale === 'ml'
                ? 'നിങ്ങളുടെ ബുക്കിംഗ് സ്ഥിരീകരിച്ചു! പിക്കപ്പ് സമയത്ത് ബോർഡിംഗ് OTP കാണിക്കുക.'
                : 'Booking confirmed. Show your Boarding OTP when your pickup vehicle arrives.'}
            </span>
          </div>
        ) : null}

        <div className="relative max-w-md">
          <Search className="h-4 w-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchBookingsPlaceholder')}
            className="w-full rounded-lg border border-zinc-200 bg-white pl-9 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#113932]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((booking) => {
            const vehicle = catalog.vehicles.find((v) => v.id === booking.vehicleId);
            const stay = catalog.stays.find((s) => s.id === booking.stayId);

            return (
              <article
                key={booking.id}
                className={`rounded-2xl bg-white border p-5 space-y-4 ${
                  booking.id === newlyBookedId
                    ? 'border-[#113932]'
                    : 'border-zinc-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold text-amber-800">
                      {booking.id}
                    </span>
                    <h2 className="text-base font-bold text-zinc-900 mt-0.5">
                      {booking.contactName}
                      {booking.organizationName
                        ? ` · ${booking.organizationName}`
                        : ''}
                    </h2>
                  </div>
                  <BookingStatusBadge status={booking.status} />
                </div>

                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <span className="font-medium text-zinc-900 truncate">
                    {booking.pickupPoint}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  <span className="font-medium text-zinc-900">Kozhikode</span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-zinc-100 text-xs">
                  <div>
                    <span className="block text-zinc-400">
                      {locale === 'ml' ? 'സമയം' : 'Schedule'}
                    </span>
                    <strong className="text-zinc-900">
                      {booking.startDate} · {booking.pickupTime}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-zinc-400">{t('pickupOtp')}</span>
                    <strong className="text-[#113932] tracking-widest">
                      {booking.pickupOtp}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-zinc-400">
                      {locale === 'ml' ? 'വാഹനം' : 'Vehicle'}
                    </span>
                    <strong className="text-zinc-900">
                      {vehicle ? pick(vehicle.name) : booking.vehicleId}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-zinc-400">
                      {locale === 'ml' ? 'താമസം' : 'Stay'}
                    </span>
                    <strong className="text-zinc-900">
                      {stay ? pick(stay.name) : booking.stayId}
                    </strong>
                  </div>
                </div>

                {booking.assignedDriver ? (
                  <div className="rounded-lg bg-[#F7F5F0] px-3.5 py-2.5 text-xs text-zinc-800">
                    <strong>{booking.assignedDriver.name}</strong> ·{' '}
                    {booking.assignedDriver.vehicleReg} ·{' '}
                    {booking.assignedDriver.phone}
                  </div>
                ) : null}

                <div className="pt-3 border-t border-zinc-100 flex items-center justify-between">
                  <span className="text-sm font-bold text-zinc-900 tabular-nums">
                    {formatINR(booking.pricing.totalCost)}{' '}
                    <span className="text-xs font-normal text-zinc-500">
                      ({formatINR(booking.pricing.perPersonCost)}/pax)
                    </span>
                  </span>
                  {booking.status !== 'cancelled' &&
                  booking.status !== 'completed' ? (
                    <button
                      type="button"
                      onClick={() => handleCancel(booking)}
                      className="text-xs font-medium text-rose-700 hover:underline"
                    >
                      {t('cancelTrip')}
                    </button>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </SiteShell>
  );
}
