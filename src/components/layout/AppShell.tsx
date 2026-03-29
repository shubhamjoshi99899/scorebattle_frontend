import { BottomNav } from "@/components/layout/BottomNav";
import { TopBar } from "@/components/layout/TopBar";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <TopBar />
      <div className="mx-auto flex min-h-[calc(100vh-72px)] w-full max-w-2xl flex-col px-4 pb-28 pt-6">
        {children}
      </div>
      <BottomNav />
    </div>
  );
}
