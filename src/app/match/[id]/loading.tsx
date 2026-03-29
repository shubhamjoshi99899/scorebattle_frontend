import { Skeleton } from "@/components/common/Skeleton";

export default function Loading() {
  return (
    <main className="space-y-5">
      <div className="card-elevated rounded-2xl p-5">
        <Skeleton className="h-5 w-24 rounded-full" />
        <Skeleton className="mt-4 h-12 w-2/3" />
        <Skeleton className="mt-6 h-16 w-40" />
      </div>
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-72 w-full" />
    </main>
  );
}
