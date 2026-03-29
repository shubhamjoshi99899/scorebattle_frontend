import { Skeleton } from "@/components/common/Skeleton";

export default function Loading() {
  return (
    <main className="space-y-6">
      <div className="card-surface rounded-2xl p-5">
        <Skeleton className="h-5 w-24 rounded-full" />
        <Skeleton className="mt-4 h-10 w-2/3" />
        <Skeleton className="mt-3 h-5 w-1/2" />
      </div>
      <div className="space-y-4">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    </main>
  );
}
