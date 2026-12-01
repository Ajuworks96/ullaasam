import { NextResponse } from 'next/server';
import { updateDatabase } from '@/lib/db';
import type {
  CalicutSpot,
  FoodPlanOption,
  StayOption,
  VehicleCategory,
  VehicleOption,
} from '@/lib/types';

type InventoryPatchPayload =
  | {
      action: 'updateVehicle';
      id: string;
      patch: Partial<Pick<VehicleOption, 'basePerDay' | 'ratePerKm' | 'maxPax' | 'available' | 'ac'>>;
    }
  | {
      action: 'addVehicle';
      vehicle: {
        category: VehicleCategory;
        nameEn: string;
        nameMl: string;
        modelExample: string;
        minPax: number;
        maxPax: number;
        basePerDay: number;
        ratePerKm: number;
        ac: boolean;
      };
    }
  | {
      action: 'updateStay';
      id: string;
      patch: Partial<Pick<StayOption, 'pricePerRoomPerNight' | 'roomsAvailable' | 'capacityPerRoom' | 'available'>>;
    }
  | {
      action: 'addStay';
      stay: {
        tier: StayOption['tier'];
        nameEn: string;
        nameMl: string;
        areaEn: string;
        areaMl: string;
        pricePerRoomPerNight: number;
        capacityPerRoom: number;
        roomsAvailable: number;
      };
    }
  | {
      action: 'updateFoodPlan';
      id: string;
      patch: Partial<Pick<FoodPlanOption, 'pricePerPersonPerDay' | 'available'>>;
    }
  | {
      action: 'updateSpot';
      id: string;
      patch: Partial<Pick<CalicutSpot, 'entryFeePerPerson' | 'active' | 'durationHours'>>;
    }
  | {
      action: 'addSpot';
      spot: {
        nameEn: string;
        nameMl: string;
        areaEn: string;
        areaMl: string;
        zone: CalicutSpot['zone'];
        durationHours: number;
        entryFeePerPerson: number;
        descriptionEn: string;
        descriptionMl: string;
      };
    };

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as InventoryPatchPayload;

    const updated = await updateDatabase((db) => {
      switch (body.action) {
        case 'updateVehicle': {
          const item = db.vehicles.find((v) => v.id === body.id);
          if (item) Object.assign(item, body.patch);
          break;
        }
        case 'addVehicle': {
          const v = body.vehicle;
          const newVehicle: VehicleOption = {
            id: `veh-custom-${Date.now()}`,
            category: v.category,
            name: { en: v.nameEn.trim(), ml: v.nameMl.trim() || v.nameEn.trim() },
            modelExample: v.modelExample.trim(),
            minPax: Math.max(1, Number(v.minPax) || 1),
            maxPax: Math.max(1, Number(v.maxPax) || 4),
            basePerDay: Math.max(0, Number(v.basePerDay) || 1500),
            ratePerKm: Math.max(1, Number(v.ratePerKm) || 12),
            ac: Boolean(v.ac),
            supportsMultiUnit: v.category === 'bike',
            features: [
              { en: 'Ullaasam Verified Fleet', ml: 'ഉല്ലാസം അംഗീകൃത വാഹനം' },
            ],
            idealFor:
              v.category === 'bike'
                ? ['solo', 'friends']
                : v.category === 'bus' || v.category === 'minibus'
                  ? ['campus', 'corporate']
                  : ['family', 'friends', 'corporate'],
            available: true,
          };
          db.vehicles.push(newVehicle);
          break;
        }
        case 'updateStay': {
          const item = db.stays.find((s) => s.id === body.id);
          if (item) Object.assign(item, body.patch);
          break;
        }
        case 'addStay': {
          const s = body.stay;
          const newStay: StayOption = {
            id: `stay-custom-${Date.now()}`,
            tier: s.tier,
            name: { en: s.nameEn.trim(), ml: s.nameMl.trim() || s.nameEn.trim() },
            area: { en: s.areaEn.trim(), ml: s.areaMl.trim() || s.areaEn.trim() },
            pricePerRoomPerNight: Math.max(0, Number(s.pricePerRoomPerNight) || 2000),
            capacityPerRoom: Math.max(1, Number(s.capacityPerRoom) || 2),
            roomsAvailable: Math.max(1, Number(s.roomsAvailable) || 5),
            rating: 4.8,
            amenities: [{ en: 'Clean AC Rooms', ml: 'വൃത്തിയുള്ള എസി മുറികൾ' }],
            idealFor: s.tier === 'camp' ? ['campus', 'friends'] : ['family', 'corporate', 'solo'],
            available: true,
          };
          db.stays.push(newStay);
          break;
        }
        case 'updateFoodPlan': {
          const item = db.foodPlans.find((f) => f.id === body.id);
          if (item) Object.assign(item, body.patch);
          break;
        }
        case 'updateSpot': {
          const item = db.spots.find((sp) => sp.id === body.id);
          if (item) Object.assign(item, body.patch);
          break;
        }
        case 'addSpot': {
          const sp = body.spot;
          const zoneImageMap: Record<CalicutSpot['zone'], string> = {
            coast: '/images/calicut-beach.jpg',
            heritage: '/images/beypore-uru.jpg',
            hills: '/images/thusharagiri-falls.svg',
            food: '/images/malabar-food.jpg',
          };
          const newSpot: CalicutSpot = {
            id: `spot-custom-${Date.now()}`,
            name: { en: sp.nameEn.trim(), ml: sp.nameMl.trim() || sp.nameEn.trim() },
            area: { en: sp.areaEn.trim(), ml: sp.areaMl.trim() || sp.areaEn.trim() },
            zone: sp.zone,
            durationHours: Math.max(1, Number(sp.durationHours) || 2),
            entryFeePerPerson: Math.max(0, Number(sp.entryFeePerPerson) || 0),
            description: {
              en: sp.descriptionEn.trim(),
              ml: sp.descriptionMl.trim() || sp.descriptionEn.trim(),
            },
            bestTime: { en: '9:00 AM – 6:00 PM', ml: 'രാവിലെ 9:00 – വൈകിട്ട് 6:00' },
            image: zoneImageMap[sp.zone],
            active: true,
            tags: ['solo', 'family', 'friends', 'campus', 'corporate'],
          };
          db.spots.push(newSpot);
          break;
        }
      }
      return db;
    });

    return NextResponse.json({
      vehicles: updated.vehicles,
      stays: updated.stays,
      foodPlans: updated.foodPlans,
      spots: updated.spots,
    });
  } catch (err) {
    console.error('PATCH /api/admin/inventory failed:', err);
    return NextResponse.json(
      { error: 'Failed to update inventory' },
      { status: 500 },
    );
  }
}
