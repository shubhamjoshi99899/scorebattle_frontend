import { Skeleton } from "@/components/common/Skeleton";

export default function TeamDetailLoading() {
  return (
    <main className="space-y-5">
      <Skeleton className="h-14 rounded-full" />
      <Skeleton className="h-64 rounded-[30px]" />
      <Skeleton className="h-14 rounded-[24px]" />
      <Skeleton className="h-40 rounded-[28px]" />
      <Skeleton className="h-40 rounded-[28px]" />
    </main>
  );
}
