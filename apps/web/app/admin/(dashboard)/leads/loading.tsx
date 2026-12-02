import { AdminLoading, ChipsSkeleton, HeaderSkeleton, TableSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return (
    <AdminLoading label="Loading leads">
      <HeaderSkeleton />
      <ChipsSkeleton count={4} />
      <TableSkeleton rows={6} columns={5} />
    </AdminLoading>
  );
}
