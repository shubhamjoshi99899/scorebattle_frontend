import { Skeleton } from "@/components/common/Skeleton";

export default function Loading() {
  return (
    <main className="space-y-4">
      <Skeleton className="h-14 w-48" />
      <Skeleton className="h-44 w-full" />
      <Skeleton className="h-44 w-full" />
      <Skeleton className="h-44 w-full" />
    </main>
  );
}
