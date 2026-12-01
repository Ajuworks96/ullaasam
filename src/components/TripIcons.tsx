'use client';

import {
  Bike,
  Briefcase,
  Bus,
  BusFront,
  Car,
  CarFront,
  GraduationCap,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import { STATUS_LABELS } from '@/lib/i18n';
import type { BookingStatus, TripTypeId, VehicleCategory } from '@/lib/types';
import { useLanguage } from './LanguageProvider';

export function TripTypeIcon({
  type,
  className = 'h-4 w-4',
}: {
  type: TripTypeId;
  className?: string;
}) {
  switch (type) {
    case 'solo':
      return <User className={className} />;
    case 'family':
      return <Users className={className} />;
    case 'friends':
      return <Sparkles className={className} />;
    case 'campus':
      return <GraduationCap className={className} />;
    case 'corporate':
      return <Briefcase className={className} />;
  }
}

export function VehicleCategoryIcon({
  category,
  className = 'h-5 w-5',
}: {
  category: VehicleCategory;
  className?: string;
}) {
  switch (category) {
    case 'bike':
      return <Bike className={className} />;
    case 'car':
      return <Car className={className} />;
    case 'suv':
      return <CarFront className={className} />;
    case 'tempo':
      return <BusFront className={className} />;
    case 'minibus':
    case 'bus':
      return <Bus className={className} />;
  }
}

const STATUS_DOT: Record<BookingStatus, string> = {
  pending: 'bg-amber-500',
  confirmed: 'bg-emerald-600',
  driver_assigned: 'bg-sky-600',
  picked_up: 'bg-[#0A3D39]',
  exploring: 'bg-[#0A3D39]',
  completed: 'bg-stone-500',
  cancelled: 'bg-rose-500',
};

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const { pick } = useLanguage();
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#FAF8F4] border border-[#E8E2D6] text-[#161E1D]">
      <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[status]}`} />
      {pick(STATUS_LABELS[status])}
    </span>
  );
}
