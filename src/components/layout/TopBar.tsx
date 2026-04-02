"use client";

import Link from "next/link";

import { useInstallPrompt } from "@/hooks/useInstallPrompt";
import { useMounted } from "@/hooks/useMounted";

export function TopBar() {
  const mounted = useMounted();
  const { canInstall, install } = useInstallPrompt();

  return (
    <header className="sticky top-0 z-20 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-2xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-3" prefetch>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[radial-gradient(circle_at_top,#404e60,#1b2430)] text-xs font-bold text-white ring-1 ring-inset ring-white/10">
            ES
          </div>
          <div>
            <p className="text-[1.3rem] font-black italic tracking-tight text-white sm:text-[1.45rem]">
              The Editorial Pulse
            </p>
          </div>
        </Link>

        {mounted ? (
          <button
            type="button"
            onClick={() => {
              if (canInstall) {
                void install();
              }
            }}
            aria-label={canInstall ? "Install app" : "Notifications"}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.04] text-white transition duration-200 hover:bg-white/[0.08]"
          >
            <span className="text-lg">◔</span>
          </button>
        ) : null}
      </div>
    </header>
  );
}
