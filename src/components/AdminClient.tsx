'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { mergeServerAndLocalBookings, upsertLocalBooking } from '@/lib/client-cache';
import { formatINR } from '@/lib/pricing';
import { INITIAL_DB, KERALA_ORIGINS, TRIP_TYPES } from '@/lib/seed-data';
import type {
  Booking,
  BookingStatus,
  CatalogResponse,
  VehicleCategory,
} from '@/lib/types';
import { useLanguage } from './LanguageProvider';
import { SiteShell } from './SiteShell';
import { BookingStatusBadge } from './TripIcons';

type AdminTab = 'bookings' | 'fleet' | 'stays' | 'spots';

export function AdminClient() {
  const { t, pick, locale } = useLanguage();
  const [tab, setTab] = useState<AdminTab>('bookings');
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
  const [driverDrafts, setDriverDrafts] = useState<
    Record<string, { name: string; phone: string; vehicleReg: string }>
  >({});

  const [newVehicle, setNewVehicle] = useState({
    category: 'suv' as VehicleCategory,
    nameEn: '',
    modelExample: '',
    maxPax: 7,
    basePerDay: 2800,
    ratePerKm: 18,
  });

  const fetchAdminData = useCallback(async () => {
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
    fetchAdminData()
      .then(({ merged, catalogData }) => {
        if (!active) return;
        setBookings(merged);
        if (catalogData) setCatalog(catalogData);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [fetchAdminData]);

  const stats = useMemo(() => {
    const active = bookings.filter((b) => b.status !== 'cancelled');
    return {
      totalBookings: bookings.length,
      needDispatch: active.filter(
        (b) => b.status === 'pending' || b.status === 'confirmed',
      ).length,
      travelers: active.reduce((s, b) => s + b.travelersCount, 0),
      revenue: active.reduce((s, b) => s + b.pricing.totalCost, 0),
    };
  }, [bookings]);

  const handleUpdateBooking = async (
    booking: Booking,
    payload: {
      status?: BookingStatus;
      assignedDriver?: { name: string; phone: string; vehicleReg: string };
    },
  ) => {
    const optimistic: Booking = {
      ...booking,
      status:
        payload.status ??
        (payload.assignedDriver && booking.status === 'confirmed'
          ? 'driver_assigned'
          : booking.status),
      assignedDriver: payload.assignedDriver ?? booking.assignedDriver,
      updatedAt: new Date().toISOString(),
    };
    upsertLocalBooking(optimistic);
    setBookings((prev) => prev.map((b) => (b.id === booking.id ? optimistic : b)));

    await fetch(`/api/bookings/${booking.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch(() => undefined);
  };

  const handleInventory = async (payload: Record<string, unknown>) => {
    const res = await fetch('/api/admin/inventory', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      setCatalog((prev) => ({
        ...prev,
        vehicles: data.vehicles,
        stays: data.stays,
        foodPlans: data.foodPlans,
        spots: data.spots,
      }));
    }
  };

  return (
    <SiteShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        <div className="border-b border-zinc-200 pb-4">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900">
            {t('adminTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1">
            {locale === 'ml'
              ? 'ഡിസ്പാച്ച്, വാഹനങ്ങൾ, താമസം & ഭക്ഷണം എന്നിവ നിയന്ത്രിക്കുക'
              : 'Manage Kerala pickup dispatches, fleet rates, stays, and attractions.'}
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl bg-[#F7F5F0] p-4">
            <span className="text-xs text-zinc-500 block">
              {locale === 'ml' ? 'ബുക്കിംഗുകൾ' : 'Bookings'}
            </span>
            <strong className="text-2xl font-bold tabular-nums">
              {stats.totalBookings}
            </strong>
          </div>
          <div className="rounded-xl bg-[#F7F5F0] p-4">
            <span className="text-xs text-zinc-500 block">
              {locale === 'ml' ? 'ഡ്രൈവർ അസൈൻ' : 'Need Dispatch'}
            </span>
            <strong className="text-2xl font-bold text-amber-700 tabular-nums">
              {stats.needDispatch}
            </strong>
          </div>
          <div className="rounded-xl bg-[#F7F5F0] p-4">
            <span className="text-xs text-zinc-500 block">
              {locale === 'ml' ? 'അതിഥികൾ' : 'Travelers'}
            </span>
            <strong className="text-2xl font-bold tabular-nums">
              {stats.travelers}
            </strong>
          </div>
          <div className="rounded-xl bg-[#F7F5F0] p-4">
            <span className="text-xs text-zinc-500 block">
              {locale === 'ml' ? 'വരുമാനം' : 'Revenue'}
            </span>
            <strong className="text-2xl font-bold text-[#113932] tabular-nums">
              {formatINR(stats.revenue)}
            </strong>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {(
            [
              ['bookings', locale === 'ml' ? 'ഡിസ്പാച്ച്' : 'Dispatches'],
              ['fleet', locale === 'ml' ? 'വാഹനങ്ങൾ' : 'Fleet (Bike–Bus)'],
              ['stays', locale === 'ml' ? 'താമസം & ഭക്ഷണം' : 'Stays & Food'],
              ['spots', locale === 'ml' ? 'സ്ഥലങ്ങൾ' : 'Calicut Spots'],
            ] as const
          ).map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap border transition ${
                tab === k
                  ? 'bg-zinc-900 text-white border-zinc-900'
                  : 'bg-white text-zinc-600 border-zinc-200'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        {tab === 'bookings' && (
          <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-2xl overflow-hidden bg-white">
            {bookings.map((booking) => {
              const draft = driverDrafts[booking.id] || {
                name: booking.assignedDriver?.name || '',
                phone: booking.assignedDriver?.phone || '',
                vehicleReg: booking.assignedDriver?.vehicleReg || '',
              };
              return (
                <div key={booking.id} className="p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold text-amber-800">
                        {booking.id} · OTP {booking.pickupOtp}
                      </span>
                      <p className="text-sm font-bold text-zinc-900">
                        {booking.contactName} · {booking.travelersCount} pax ·{' '}
                        {formatINR(booking.pricing.totalCost)}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {booking.pickupPoint} · {booking.startDate}
                      </p>
                    </div>
                    <BookingStatusBadge status={booking.status} />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <input
                      type="text"
                      placeholder="Driver Name"
                      value={draft.name}
                      onChange={(e) =>
                        setDriverDrafts((p) => ({
                          ...p,
                          [booking.id]: { ...draft, name: e.target.value },
                        }))
                      }
                      className="rounded-lg border border-zinc-200 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Driver Phone"
                      value={draft.phone}
                      onChange={(e) =>
                        setDriverDrafts((p) => ({
                          ...p,
                          [booking.id]: { ...draft, phone: e.target.value },
                        }))
                      }
                      className="rounded-lg border border-zinc-200 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Reg (KL-11-...)"
                      value={draft.vehicleReg}
                      onChange={(e) =>
                        setDriverDrafts((p) => ({
                          ...p,
                          [booking.id]: { ...draft, vehicleReg: e.target.value },
                        }))
                      }
                      className="rounded-lg border border-zinc-200 px-3 py-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateBooking(booking, { assignedDriver: draft })
                      }
                      className="rounded-lg bg-[#113932] text-white px-3 py-2 text-xs font-semibold"
                    >
                      Assign Driver
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        ['confirmed', 'Confirmed'],
                        ['picked_up', 'Picked Up'],
                        ['exploring', 'In Kozhikode'],
                        ['completed', 'Completed'],
                      ] as const
                    ).map(([st, lbl]) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleUpdateBooking(booking, { status: st })}
                        className={`px-3 py-1 rounded-lg text-xs font-medium border ${
                          booking.status === st
                            ? 'bg-zinc-900 text-white border-zinc-900'
                            : 'bg-zinc-50 text-zinc-600 border-zinc-200'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'fleet' && (
          <div className="space-y-4">
            <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-2xl overflow-hidden bg-white">
              {catalog.vehicles.map((v) => (
                <div
                  key={v.id}
                  className="p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-zinc-900">
                      {pick(v.name)}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {formatINR(v.basePerDay)}/day · {formatINR(v.ratePerKm)}/km
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleInventory({
                          action: 'updateVehicle',
                          id: v.id,
                          patch: { basePerDay: v.basePerDay + 100 },
                        })
                      }
                      className="rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium"
                    >
                      +₹100
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleInventory({
                          action: 'updateVehicle',
                          id: v.id,
                          patch: { available: !v.available },
                        })
                      }
                      className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                        v.available
                          ? 'bg-emerald-50 text-emerald-800'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {v.available ? 'Active' : 'Off'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-[#F7F5F0] p-4 space-y-3">
              <p className="text-xs font-semibold text-zinc-700">Add Vehicle</p>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                <select
                  value={newVehicle.category}
                  onChange={(e) =>
                    setNewVehicle((p) => ({
                      ...p,
                      category: e.target.value as VehicleCategory,
                    }))
                  }
                  className="rounded-lg border border-zinc-200 bg-white px-3 py-2"
                >
                  <option value="bike">Bike</option>
                  <option value="car">Car</option>
                  <option value="suv">SUV</option>
                  <option value="tempo">Tempo</option>
                  <option value="minibus">Mini Bus</option>
                  <option value="bus">Bus</option>
                </select>
                <input
                  type="text"
                  placeholder="Vehicle Name"
                  value={newVehicle.nameEn}
                  onChange={(e) =>
                    setNewVehicle((p) => ({ ...p, nameEn: e.target.value }))
                  }
                  className="rounded-lg border border-zinc-200 bg-white px-3 py-2"
                />
                <input
                  type="text"
                  placeholder="Model Example"
                  value={newVehicle.modelExample}
                  onChange={(e) =>
                    setNewVehicle((p) => ({ ...p, modelExample: e.target.value }))
                  }
                  className="rounded-lg border border-zinc-200 bg-white px-3 py-2"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newVehicle.nameEn.trim()) return;
                    handleInventory({
                      action: 'addVehicle',
                      vehicle: {
                        ...newVehicle,
                        nameMl: newVehicle.nameEn,
                        minPax: 1,
                        ac: newVehicle.category !== 'bike',
                      },
                    });
                    setNewVehicle((p) => ({ ...p, nameEn: '', modelExample: '' }));
                  }}
                  className="rounded-lg bg-[#113932] text-white px-4 py-2 font-semibold"
                >
                  Add to Fleet
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === 'stays' && (
          <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-2xl overflow-hidden bg-white">
            {catalog.stays.map((s) => (
              <div
                key={s.id}
                className="p-4 flex items-center justify-between gap-2"
              >
                <div>
                  <p className="text-sm font-semibold text-zinc-900">
                    {pick(s.name)}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {formatINR(s.pricePerRoomPerNight)}/night · {s.roomsAvailable} rooms
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleInventory({
                      action: 'updateStay',
                      id: s.id,
                      patch: { available: !s.available },
                    })
                  }
                  className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                    s.available
                      ? 'bg-emerald-50 text-emerald-800'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {s.available ? 'Active' : 'Off'}
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'spots' && (
          <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-2xl overflow-hidden bg-white">
            {catalog.spots.map((sp) => (
              <div
                key={sp.id}
                className="p-4 flex items-center justify-between gap-2"
              >
                <div>
                  <p className="text-sm font-semibold text-zinc-900">
                    {pick(sp.name)}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {pick(sp.area)} ·{' '}
                    {sp.entryFeePerPerson === 0
                      ? 'Free'
                      : formatINR(sp.entryFeePerPerson)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleInventory({
                      action: 'updateSpot',
                      id: sp.id,
                      patch: { active: !sp.active },
                    })
                  }
                  className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                    sp.active
                      ? 'bg-emerald-50 text-emerald-800'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {sp.active ? 'Active' : 'Off'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </SiteShell>
  );
}
