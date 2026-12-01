import type { Booking } from './types';

const BOOKINGS_CACHE_KEY = 'ullaasam_web_bookings_v1';

export function saveBookingsLocally(bookings: Booking[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BOOKINGS_CACHE_KEY, JSON.stringify(bookings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLocalBookings(): Booking[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(BOOKINGS_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Booking[]) : [];
  } catch {
    return [];
  }
}

export function mergeServerAndLocalBookings(serverList: Booking[]): Booking[] {
  const localList = loadLocalBookings();
  const byId = new Map<string, Booking>();
  for (const item of localList) {
    byId.set(item.id, item);
  }
  for (const item of serverList) {
    const existing = byId.get(item.id);
    if (!existing) {
      byId.set(item.id, item);
    } else {
      const serverTime = Date.parse(item.updatedAt || item.createdAt) || 0;
      const localTime = Date.parse(existing.updatedAt || existing.createdAt) || 0;
      byId.set(item.id, serverTime >= localTime ? item : existing);
    }
  }
  const merged = Array.from(byId.values()).sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  );
  saveBookingsLocally(merged);
  return merged;
}

export function upsertLocalBooking(booking: Booking): void {
  const current = loadLocalBookings();
  const next = [booking, ...current.filter((b) => b.id !== booking.id)];
  saveBookingsLocally(next);
}
