import { NextResponse } from 'next/server';
import { readDatabase, updateDatabase } from '@/lib/db';
import {
  calculatePackagePricing,
  getEffectiveVehicleUnits,
} from '@/lib/pricing';
import { KERALA_ORIGINS } from '@/lib/seed-data';
import type {
  Booking,
  BookingAddons,
  DietPreference,
  TripTypeId,
} from '@/lib/types';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const statusFilter = searchParams.get('status');
    const queryFilter = searchParams.get('q')?.trim().toLowerCase();

    const db = await readDatabase();
    let bookings = [...db.bookings].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

    if (statusFilter && statusFilter !== 'all') {
      bookings = bookings.filter((b) => b.status === statusFilter);
    }
    if (queryFilter) {
      bookings = bookings.filter(
        (b) =>
          b.id.toLowerCase().includes(queryFilter) ||
          b.contactName.toLowerCase().includes(queryFilter) ||
          b.contactPhone.toLowerCase().includes(queryFilter) ||
          b.pickupPoint.toLowerCase().includes(queryFilter) ||
          b.organizationName.toLowerCase().includes(queryFilter),
      );
    }

    return NextResponse.json({ bookings });
  } catch (err) {
    console.error('GET /api/bookings failed:', err);
    return NextResponse.json(
      { error: 'Failed to fetch bookings' },
      { status: 500 },
    );
  }
}

interface CreateBookingBody {
  tripType: TripTypeId;
  travelersCount: number;
  originId: string;
  pickupPoint: string;
  dropPoint: string;
  startDate: string;
  pickupTime: string;
  days: number;
  nights: number;
  vehicleId: string;
  vehicleUnits?: number;
  foodPlanId: string;
  dietPreference?: DietPreference;
  stayId: string;
  spotIds: string[];
  addons?: Partial<BookingAddons>;
  contactName: string;
  contactPhone: string;
  contactEmail?: string;
  organizationName?: string;
  specialNotes?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateBookingBody;

    if (
      !body.contactName?.trim() ||
      !body.contactPhone?.trim() ||
      !body.pickupPoint?.trim() ||
      !body.startDate
    ) {
      return NextResponse.json(
        { error: 'Contact name, mobile, pickup point, and start date are required.' },
        { status: 400 },
      );
    }

    const origin = KERALA_ORIGINS.find((o) => o.id === body.originId);
    if (!origin) {
      return NextResponse.json({ error: 'Invalid origin selected.' }, { status: 400 });
    }

    let createdBooking!: Booking;

    await updateDatabase((db) => {
      const vehicle = db.vehicles.find((v) => v.id === body.vehicleId);
      const foodPlan = db.foodPlans.find((f) => f.id === body.foodPlanId);
      const stay = db.stays.find((s) => s.id === body.stayId);

      if (!vehicle || !foodPlan || !stay) {
        throw new Error('INVALID_CATALOG_SELECTION');
      }

      const travelersCount = Math.min(60, Math.max(1, Number(body.travelersCount) || 1));
      const days = Math.min(10, Math.max(1, Number(body.days) || 1));
      const nights = Math.min(days, Math.max(0, Number(body.nights) ?? days - 1));
      const vehicleUnits = getEffectiveVehicleUnits(
        vehicle,
        travelersCount,
        Number(body.vehicleUnits) || 1,
      );

      const selectedSpots = db.spots.filter((s) =>
        Array.isArray(body.spotIds) ? body.spotIds.includes(s.id) : false,
      );

      const addons: BookingAddons = {
        tourGuide: Boolean(body.addons?.tourGuide),
        photography: Boolean(body.addons?.photography),
        campfire: Boolean(body.addons?.campfire),
        campusLetter: Boolean(body.addons?.campusLetter),
        gstInvoice: Boolean(body.addons?.gstInvoice),
      };

      const pricing = calculatePackagePricing({
        tripType: body.tripType || 'family',
        travelersCount,
        origin,
        days,
        nights,
        vehicle,
        vehicleUnits,
        foodPlan,
        stay,
        selectedSpots,
        addons,
      });

      const nextNum = 1043 + db.bookings.length;
      const now = new Date().toISOString();
      const otp = String(1000 + Math.floor(Math.random() * 9000));

      createdBooking = {
        id: `ULM-2026-${nextNum}`,
        createdAt: now,
        updatedAt: now,
        tripType: body.tripType || 'family',
        travelersCount,
        originId: origin.id,
        pickupPoint: body.pickupPoint.trim(),
        dropPoint: body.dropPoint?.trim() || body.pickupPoint.trim(),
        startDate: body.startDate,
        pickupTime: body.pickupTime || '06:00',
        days,
        nights,
        vehicleId: vehicle.id,
        vehicleUnits,
        foodPlanId: foodPlan.id,
        dietPreference: body.dietPreference || 'mixed',
        stayId: stay.id,
        roomsCount: pricing.roomsCount,
        spotIds: selectedSpots.map((s) => s.id),
        addons,
        contactName: body.contactName.trim(),
        contactPhone: body.contactPhone.trim(),
        contactEmail: body.contactEmail?.trim() || '',
        organizationName: body.organizationName?.trim() || '',
        specialNotes: body.specialNotes?.trim() || '',
        pricing,
        status: 'confirmed',
        pickupOtp: otp,
      };

      db.bookings.unshift(createdBooking);
      return db;
    });

    return NextResponse.json({ booking: createdBooking }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === 'INVALID_CATALOG_SELECTION') {
      return NextResponse.json(
        { error: 'Selected vehicle, food plan, or stay could not be found.' },
        { status: 400 },
      );
    }
    console.error('POST /api/bookings failed:', err);
    return NextResponse.json(
      { error: 'Unable to create booking.' },
      { status: 500 },
    );
  }
}
