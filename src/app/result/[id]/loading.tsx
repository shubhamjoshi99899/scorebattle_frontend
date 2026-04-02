import { Skeleton } from "@/components/common/Skeleton";

export default function ResultLoading() {
  return (
    <main className="space-y-5">
      <Skeleton className="h-16 rounded-2xl" />
      <Skeleton className="h-52 rounded-2xl" />
      <Skeleton className="h-32 rounded-2xl" />
      <Skeleton className="h-40 rounded-2xl" />
      <Skeleton className="h-64 rounded-2xl" />
    </main>
  );
}
