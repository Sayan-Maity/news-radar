import { Card } from '@/shared/components/Card';
import { Skeleton } from '@/shared/components/Skeleton';

export const DashboardPage = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Overview Dashboard</h1>
          <p className="text-sm text-slate-400">Live venue occupancy, footfall trends, and demographic breakdowns.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Live Occupancy</p>
          <div className="mt-2 text-3xl font-bold text-white">—</div>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Today&apos;s Footfall</p>
          <div className="mt-2 text-3xl font-bold text-white">—</div>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Average Dwell Time</p>
          <div className="mt-2 text-3xl font-bold text-white">—</div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <p className="text-sm font-semibold text-slate-200 mb-4">Occupancy Timeline</p>
          <Skeleton className="h-60 w-full" />
        </Card>
        <Card>
          <p className="text-sm font-semibold text-slate-200 mb-4">Demographics Breakdown</p>
          <Skeleton className="h-60 w-full" />
        </Card>
      </div>
    </div>
  );
};
