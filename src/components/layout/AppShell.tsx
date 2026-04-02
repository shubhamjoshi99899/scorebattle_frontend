"use client";

import { usePathname } from "next/navigation";

import { BottomNav } from "@/components/layout/BottomNav";
import { TopBar } from "@/components/layout/TopBar";
import { OnboardingGate } from "@/components/onboarding/OnboardingGate";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthRoute = pathname.startsWith("/auth");

  return (
    <div className="min-h-screen">
      {isAuthRoute ? (
        <div className="min-h-screen">{children}</div>
      ) : (
        <>
          <TopBar />
          <div className="mx-auto flex min-h-[calc(100vh-72px)] w-full max-w-2xl flex-col px-4 pb-28 pt-6">
            {children}
          </div>
          <BottomNav />
        </>
      )}
      <OnboardingGate />
    </div>
  );
}
