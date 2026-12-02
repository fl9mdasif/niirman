import { AdminLoading, ChartCardSkeleton, ChipsSkeleton, HeaderSkeleton, StatsSkeleton, TableSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return (
    <AdminLoading label="Loading sales report">
      <HeaderSkeleton />
      <ChipsSkeleton count={4} />
      <StatsSkeleton />
      <div className="grid gap-4 xl:grid-cols-3">
        <ChartCardSkeleton className="xl:col-span-2" />
        <ChartCardSkeleton height={200} />
      </div>
      <TableSkeleton rows={5} columns={3} />
    </AdminLoading>
  );
}
