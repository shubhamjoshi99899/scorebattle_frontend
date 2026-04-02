"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";
import { useAuthSession } from "@/hooks/useAuthSession";
import type { AuthSession } from "@/lib/auth/session";
import { authHref, authSetupHref, resolveSafeNextPath } from "@/utils/auth";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const session = useAuthSession();
  const nextPath = resolveSafeNextPath(searchParams.get("next"));

  useEffect(() => {
    if (!session) {
      return;
    }

    router.replace(
      session.user.setupComplete
        ? nextPath
        : authSetupHref(nextPath),
    );
  }, [nextPath, router, session]);

  const handleSuccess = (authSession: AuthSession) => {
    router.replace(
      authSession.user.setupComplete
        ? nextPath
        : authSetupHref(nextPath),
    );
  };

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(255,125,109,0.08),transparent_22%),linear-gradient(180deg,#0d0f14_0%,#11131a_100%)] px-6 pb-10 pt-8 text-white">
      <div className="mx-auto w-full max-w-md">
        <div className="flex items-center justify-between">
          <Link href="/" prefetch className="text-xl font-black italic tracking-tight">
            THEPULSE
          </Link>
          <Link href="/" prefetch className="text-sm font-semibold text-white/70">
            Skip
          </Link>
        </div>

        <section className="mt-14 space-y-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#ff958a]">
            Welcome Back
          </p>
          <h1 className="text-[3.2rem] font-black leading-[0.95] tracking-[-0.07em]">
            Step back into the arena.
          </h1>
          <p className="max-w-[20rem] text-lg leading-8 text-white/55">
            Sign in with Google to join rooms, save your squad, and unlock your profile.
          </p>
        </section>

        <section className="card-surface mt-10 rounded-[30px] p-6">
          <GoogleAuthButton label="Continue with Google" onSuccess={handleSuccess} />

          <div className="mt-6 flex items-center gap-3 text-sm uppercase tracking-[0.18em] text-white/35">
            <span className="h-px flex-1 bg-white/10" />
            Or continue with
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <div className="mt-6 space-y-4">
            <div className="rounded-[20px] bg-white/[0.05] px-4 py-4 text-base text-white/35">
              name@iplpulse.com
            </div>
            <div className="rounded-[20px] bg-white/[0.05] px-4 py-4 text-base text-white/35">
              Password authentication coming soon
            </div>
          </div>

          <p className="mt-6 text-sm leading-6 text-white/55">
            Google authentication is currently the active sign-in method in this build.
          </p>
        </section>

        <div className="mt-8 text-center text-lg text-white/60">
          New to the stadium?{" "}
          <Link
            href={authHref("signup", nextPath)}
            prefetch
            className="font-semibold text-[#ff958a]"
          >
            Sign Up Now
          </Link>
        </div>
      </div>
    </main>
  );
}
