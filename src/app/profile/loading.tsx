import { Skeleton } from "@/components/common/Skeleton";

export default function ProfileLoading() {
  return (
    <main className="space-y-5">
      <Skeleton className="h-40 rounded-[30px]" />
      <div className="grid grid-cols-2 gap-3">
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
      </div>
      <Skeleton className="h-56 rounded-[30px]" />
    </main>
  );
}
