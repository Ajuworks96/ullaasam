import { NextResponse } from 'next/server';
import { readDatabase, updateDatabase } from '@/lib/db';
import type { AssignedDriver, Booking, BookingStatus } from '@/lib/types';

const VALID_STATUSES: BookingStatus[] = [
  'pending',
  'confirmed',
  'driver_assigned',
  'picked_up',
  'exploring',
  'completed',
  'cancelled',
];

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const db = await readDatabase();
    const booking = db.bookings.find((b) => b.id === id);
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }
    return NextResponse.json({ booking });
  } catch (err) {
    console.error('GET /api/bookings/[id] failed:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

interface PatchBookingBody {
  status?: BookingStatus;
  assignedDriver?: AssignedDriver;
  specialNotes?: string;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as PatchBookingBody;

    if (body.status && !VALID_STATUSES.includes(body.status)) {
      return NextResponse.json({ error: 'Invalid booking status' }, { status: 400 });
    }

    let updatedBooking: Booking | null = null;

    await updateDatabase((db) => {
      const idx = db.bookings.findIndex((b) => b.id === id);
      if (idx === -1) return db;

      const existing = db.bookings[idx];
      const next: Booking = {
        ...existing,
        status: body.status ?? existing.status,
        assignedDriver:
          body.assignedDriver &&
          body.assignedDriver.name.trim() &&
          body.assignedDriver.phone.trim()
            ? {
                name: body.assignedDriver.name.trim(),
                phone: body.assignedDriver.phone.trim(),
                vehicleReg: body.assignedDriver.vehicleReg.trim() || 'KL-11-UL-2026',
              }
            : existing.assignedDriver,
        specialNotes:
          typeof body.specialNotes === 'string'
            ? body.specialNotes
            : existing.specialNotes,
        updatedAt: new Date().toISOString(),
      };

      if (body.assignedDriver && !body.status && existing.status === 'confirmed') {
        next.status = 'driver_assigned';
      }

      db.bookings[idx] = next;
      updatedBooking = next;
      return db;
    });

    if (!updatedBooking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    return NextResponse.json({ booking: updatedBooking });
  } catch (err) {
    console.error('PATCH /api/bookings/[id] failed:', err);
    return NextResponse.json({ error: 'Failed to update booking' }, { status: 500 });
  }
}
