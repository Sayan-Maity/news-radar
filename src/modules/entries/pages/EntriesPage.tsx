import { Card } from '@/shared/components/Card';
import { Skeleton } from '@/shared/components/Skeleton';

export const EntriesPage = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Crowd Entries &amp; Exits</h1>
          <p className="text-sm text-slate-400">Visit-level audit records, zone dwell times, and individual entry details.</p>
        </div>
      </div>

      <Card>
        <p className="text-sm font-semibold text-slate-200 mb-4">Visitor Log</p>
        <div className="space-y-3">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </Card>
    </div>
  );
};
