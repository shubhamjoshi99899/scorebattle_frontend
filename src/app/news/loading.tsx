import { Skeleton } from "@/components/common/Skeleton";

export default function NewsLoading() {
  return (
    <main className="space-y-5">
      <Skeleton className="h-56 rounded-[28px]" />
      <Skeleton className="h-36 rounded-[24px]" />
      <Skeleton className="h-36 rounded-[24px]" />
      <div className="-mx-4 overflow-hidden px-4">
        <div className="flex gap-3">
          <Skeleton className="h-44 w-[13.5rem] shrink-0 rounded-[22px]" />
          <Skeleton className="h-44 w-[13.5rem] shrink-0 rounded-[22px]" />
        </div>
      </div>
      <Skeleton className="h-24 rounded-[22px]" />
      <Skeleton className="h-24 rounded-[22px]" />
    </main>
  );
}
