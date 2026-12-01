import { Suspense } from 'react';
import { PlannerClient } from '@/components/PlannerClient';

export default function PlannerPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center text-sm font-medium text-[#6B7875]">
          Loading package builder...
        </div>
      }
    >
      <PlannerClient />
    </Suspense>
  );
}
