"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useAuthSession } from "@/hooks/useAuthSession";
import { authHref } from "@/utils/auth";

const items = [
  { href: "/" as Route, label: "Home", icon: "⌂" },
  { href: "/rooms" as Route, label: "Rooms", icon: "◎" },
  { href: "/news" as Route, label: "News", icon: "▤" },
  { href: "/rank" as Route, label: "Rank", icon: "▥" },
  { href: "/profile" as Route, label: "Profile", icon: "◌" },
];

export function BottomNav() {
  const pathname = usePathname();
  const session = useAuthSession();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 bg-background/95 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 backdrop-blur-xl">
      <div className="mx-auto grid w-full max-w-2xl grid-cols-5 gap-2 px-4">
        {items.map((item) => {
          const href =
            item.href === "/profile" && !session
              ? (authHref("login", "/profile") as Route)
              : item.href;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={href}
              prefetch
              className={`rounded-[22px] px-3 py-3 text-center transition duration-200 ${
                active
                  ? "bg-[#122a5c] text-[#6da8ff] shadow-[0_16px_36px_rgba(8,18,40,0.36)]"
                  : "bg-white/[0.03] text-muted hover:bg-white/[0.06] hover:text-text"
              }`}
            >
              <div className="flex flex-col items-center gap-1">
                <span className="text-lg">{item.icon}</span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em]">
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
