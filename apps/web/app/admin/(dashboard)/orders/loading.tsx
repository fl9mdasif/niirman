import { AdminLoading, ChipsSkeleton, HeaderSkeleton, TableSkeleton } from "@/components/admin/skeletons";

export default function Loading() {
  return (
    <AdminLoading label="Loading orders">
      <HeaderSkeleton action />
      <ChipsSkeleton count={5} />
      <ChipsSkeleton count={4} />
      <TableSkeleton rows={7} columns={6} />
    </AdminLoading>
  );
}
