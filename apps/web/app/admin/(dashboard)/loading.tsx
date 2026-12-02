import { AdminLoading, ChartCardSkeleton, HeaderSkeleton, ListCardsSkeleton, StatsSkeleton } from "@/components/admin/skeletons";

/** Overview while its numbers load. Other admin screens bring their own loading.tsx. */
export default function Loading() {
  return (
    <AdminLoading label="Loading overview">
      <HeaderSkeleton />
      <StatsSkeleton />
      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCardSkeleton className="lg:col-span-2" />
        <ChartCardSkeleton height={200} />
      </div>
      <ListCardsSkeleton count={5} />
    </AdminLoading>
  );
}
