"use client";

import Link from "next/link";

import { authHref } from "@/utils/auth";

type AuthRequiredCardProps = {
  title: string;
  description: string;
  nextPath: string;
};

export function AuthRequiredCard({
  title,
  description,
  nextPath,
}: AuthRequiredCardProps) {
  return (
    <div className="card-elevated rounded-[30px] p-6 text-center">
      <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#ff8f86]">
        Sign in required
      </p>
      <h1 className="mt-3 text-2xl font-black tracking-tight text-white">{title}</h1>
      <p className="mt-3 text-base leading-7 text-muted">{description}</p>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Link
          href={authHref("signup", nextPath)}
          prefetch
          className="rounded-full bg-[#ff7568] px-5 py-3 text-sm font-semibold text-[#180908]"
        >
          Sign up with Google
        </Link>
        <Link
          href={authHref("login", nextPath)}
          prefetch
          className="rounded-full bg-white/[0.06] px-5 py-3 text-sm font-semibold text-white"
        >
          Log in
        </Link>
      </div>
    </div>
  );
}
