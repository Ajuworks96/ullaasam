import { NextResponse } from 'next/server';
import { readDatabase } from '@/lib/db';
import { KERALA_ORIGINS, SIGNATURE_PACKAGES, TRIP_TYPES } from '@/lib/seed-data';

export async function GET() {
  try {
    const db = await readDatabase();
    return NextResponse.json({
      tripTypes: TRIP_TYPES,
      origins: KERALA_ORIGINS,
      vehicles: db.vehicles,
      foodPlans: db.foodPlans,
      stays: db.stays,
      spots: db.spots,
      signaturePackages: SIGNATURE_PACKAGES,
    });
  } catch (err) {
    console.error('GET /api/catalog failed:', err);
    return NextResponse.json(
      { error: 'Unable to load Ullaasam catalog' },
      { status: 500 },
    );
  }
}
