import { Suspense } from 'react';
import { TripsClient } from '@/components/TripsClient';

export default function TripsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center text-sm font-medium text-[#6B7875]">
          Loading boarding passes...
        </div>
      }
    >
      <TripsClient />
    </Suspense>
  );
}
