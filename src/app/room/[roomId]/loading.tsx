import { Skeleton } from "@/components/common/Skeleton";

export default function Loading() {
  return (
    <main className="space-y-4">
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-48 w-full" />
      <Skeleton className="h-72 w-full" />
    </main>
  );
}
