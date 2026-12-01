'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Plus, Search } from 'lucide-react';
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
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#161E1D]">
              {t('tripsTitle')}
            </h1>
            <p className="text-xs text-[#6B7875] mt-0.5">
              {locale === 'ml'
                ? 'ബോർഡിംഗ് OTP, ഡ്രൈവർ വിവരങ്ങൾ & പാക്കേജ് പാസ്'
                : 'Boarding OTP, assigned driver & trip pass details'}
            </p>
          </div>
          <Link
            href="/planner"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A3D39] px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{locale === 'ml' ? 'പുതിയ യാത്ര' : 'Plan Trip'}</span>
          </Link>
        </div>

        {newlyBookedId ? (
          <div className="rounded-2xl bg-[#F0F5F4] border border-[#0A3D39] p-4 flex items-center gap-3 text-xs text-[#0A3D39]">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>
              <strong>{newlyBookedId}</strong> —{' '}
              {locale === 'ml'
                ? 'നിങ്ങളുടെ ബുക്കിംഗ് സ്ഥിരീകരിച്ചു! ബോർഡിംഗ് പാസ് താഴെ കാണാം.'
                : 'Reservation confirmed! Show your Boarding OTP when your vehicle arrives.'}
            </span>
          </div>
        ) : null}

        <div className="relative max-w-md">
          <Search className="h-4 w-4 text-[#6B7875] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchBookingsPlaceholder')}
            className="w-full rounded-xl border border-[#E8E2D6] bg-white pl-9 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A3D39]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((booking) => {
            const vehicle = catalog.vehicles.find((v) => v.id === booking.vehicleId);
            const stay = catalog.stays.find((s) => s.id === booking.stayId);

            return (
              <article
                key={booking.id}
                className={`rounded-3xl bg-white border p-5 space-y-4 ${
                  booking.id === newlyBookedId
                    ? 'border-[#0A3D39]'
                    : 'border-[#E8E2D6]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-[#C28E3A]">
                      {booking.id}
                    </span>
                    <h2 className="text-base font-bold text-[#161E1D]">
                      {booking.contactName}
                      {booking.organizationName
                        ? ` · ${booking.organizationName}`
                        : ''}
                    </h2>
                  </div>
                  <BookingStatusBadge status={booking.status} />
                </div>

                <div className="flex items-center gap-2 text-xs text-[#6B7875]">
                  <span className="font-semibold text-[#161E1D] truncate">
                    {booking.pickupPoint}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  <span className="font-semibold text-[#161E1D]">Kozhikode</span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#E8E2D6] text-xs">
                  <div>
                    <span className="block text-[#6B7875]">
                      {locale === 'ml' ? 'സമയം' : 'Schedule'}
                    </span>
                    <strong className="text-[#161E1D]">
                      {booking.startDate} · {booking.pickupTime}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[#6B7875]">{t('pickupOtp')}</span>
                    <strong className="text-[#0A3D39] tracking-widest">
                      {booking.pickupOtp}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[#6B7875]">
                      {locale === 'ml' ? 'വാഹനം' : 'Ride'}
                    </span>
                    <strong className="text-[#161E1D]">
                      {vehicle ? pick(vehicle.name) : booking.vehicleId}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[#6B7875]">
                      {locale === 'ml' ? 'താമസം' : 'Stay'}
                    </span>
                    <strong className="text-[#161E1D]">
                      {stay ? pick(stay.name) : booking.stayId}
                    </strong>
                  </div>
                </div>

                {booking.assignedDriver ? (
                  <div className="rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] px-3.5 py-2.5 text-xs">
                    <strong>{booking.assignedDriver.name}</strong> ·{' '}
                    {booking.assignedDriver.vehicleReg} ·{' '}
                    {booking.assignedDriver.phone}
                  </div>
                ) : null}

                <div className="pt-3 border-t border-[#E8E2D6] flex items-center justify-between">
                  <span className="text-sm font-bold text-[#0A3D39] tabular-nums">
                    {formatINR(booking.pricing.totalCost)}{' '}
                    <span className="text-xs font-normal text-[#6B7875]">
                      ({formatINR(booking.pricing.perPersonCost)}/pax)
                    </span>
                  </span>
                  {booking.status !== 'cancelled' &&
                  booking.status !== 'completed' ? (
                    <button
                      type="button"
                      onClick={() => handleCancel(booking)}
                      className="text-xs font-semibold text-rose-700 hover:underline"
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
