"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { Skeleton } from "@/components/common/Skeleton";
import { useAuthSession } from "@/hooks/useAuthSession";
import { useTeams } from "@/hooks/queries/useTeams";
import { clearAuthSession, updateAuthProfile } from "@/lib/auth/session";
import { resolveSafeNextPath } from "@/utils/auth";

function initials(name?: string | null) {
  return (name ?? "IPL")
    .split(" ")
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function SetupPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const session = useAuthSession();
  const teamsQuery = useTeams();
  const nextPath = resolveSafeNextPath(searchParams.get("next"));

  const [displayName, setDisplayName] = useState(session?.user.name ?? "");
  const [favoriteTeamSlug, setFavoriteTeamSlug] = useState(session?.user.preferredTeamSlug ?? "");
  const [liveMatches, setLiveMatches] = useState(session?.user.notifications?.liveMatches ?? true);
  const [news, setNews] = useState(session?.user.notifications?.news ?? true);
  const [fantasy, setFantasy] = useState(session?.user.notifications?.fantasy ?? false);

  const teams = useMemo(() => (teamsQuery.data ?? []).slice(0, 8), [teamsQuery.data]);

  if (!session) {
    return (
      <main className="min-h-screen bg-[linear-gradient(180deg,#0d0f14_0%,#11131a_100%)] px-6 pb-10 pt-8 text-white">
        <div className="mx-auto w-full max-w-md">
          <div className="card-surface rounded-[30px] p-6 text-center">
            <h1 className="text-2xl font-black tracking-tight text-white">Sign in first</h1>
            <p className="mt-3 text-base leading-7 text-white/55">
              Setup is available after Google authentication.
            </p>
            <Link
              href={`/auth/login?next=${encodeURIComponent(nextPath)}`}
              prefetch
              className="mt-6 inline-flex rounded-full bg-[#ff7568] px-5 py-3 text-sm font-semibold text-[#180908]"
            >
              Continue to login
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#0d0f14_0%,#11131a_100%)] px-6 pb-10 pt-8 text-white">
      <div className="mx-auto w-full max-w-md">
        <div className="flex items-center justify-between">
          <Link href="/" prefetch className="text-xl font-black italic tracking-tight">
            THE PULSE
          </Link>
          <button
            type="button"
            onClick={() => {
              clearAuthSession();
              router.replace("/");
            }}
            className="text-sm font-semibold text-white/70"
          >
            Cancel
          </button>
        </div>

        <section className="mt-10 space-y-5">
          <div className="card-surface rounded-[30px] p-6 text-center">
            <div className="mx-auto flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-white/[0.05] ring-1 ring-white/10">
              {session.user.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={session.user.avatarUrl} alt={session.user.name} className="h-full w-full object-cover" />
              ) : (
                <span className="text-3xl font-black text-white">{initials(session.user.name)}</span>
              )}
            </div>
            <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#ff958a]">
              Google account linked
            </p>
            <p className="mt-2 text-sm text-white/55">{session.user.email}</p>
          </div>

          <div className="card-surface rounded-[30px] p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/45">
              Display Name
            </p>
            <input
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              placeholder="Enter your display name"
              className="mt-4 w-full rounded-[20px] border border-white/8 bg-white/[0.05] px-4 py-4 text-base text-white outline-none"
            />
            <p className="mt-3 text-sm leading-6 text-white/55">
              This is how you&apos;ll appear in prediction rooms and leaderboards.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[2rem] font-black leading-none tracking-[-0.05em]">
                  Choose your squad
                </h2>
                <p className="mt-2 text-base leading-7 text-white/55">
                  We&apos;ll personalize parts of the experience around your primary team.
                </p>
              </div>
              <span className="rounded-md bg-[#463a11] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#ffd54f]">
                Required
              </span>
            </div>

            {teamsQuery.isLoading ? (
              <div className="grid grid-cols-3 gap-3">
                <Skeleton className="h-28 rounded-[22px]" />
                <Skeleton className="h-28 rounded-[22px]" />
                <Skeleton className="h-28 rounded-[22px]" />
              </div>
            ) : (
              <div className="-mx-1 overflow-x-auto px-1">
                <div className="flex gap-3">
                  {teams.map((team) => {
                    const active = favoriteTeamSlug === team.slug;
                    return (
                      <button
                        key={team.slug ?? team.name}
                        type="button"
                        onClick={() => setFavoriteTeamSlug(team.slug ?? "")}
                        className={`min-w-[6.5rem] rounded-[24px] border p-3 text-center transition duration-200 ${
                          active
                            ? "border-[#ff8f86] bg-[#241919] shadow-[0_0_0_1px_rgba(255,143,134,0.6)]"
                            : "border-white/8 bg-white/[0.03]"
                        }`}
                      >
                        <div className="flex h-16 items-center justify-center rounded-[18px] bg-black/35">
                          {team.logoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={team.logoUrl} alt={team.name ?? "Team"} className="h-10 w-10 object-contain" />
                          ) : (
                            <span className="text-lg font-black text-white">{team.shortName}</span>
                          )}
                        </div>
                        <p className="mt-3 text-sm font-semibold text-white">
                          {team.shortName ?? team.name}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="card-surface rounded-[30px] p-6">
            <h2 className="text-[2rem] font-black leading-none tracking-[-0.05em]">
              Sync the Pulse
            </h2>
            <div className="mt-5 space-y-5">
              {[
                {
                  label: "Live Match Updates",
                  detail: "Real-time wickets and score milestones",
                  enabled: liveMatches,
                  onToggle: setLiveMatches,
                },
                {
                  label: "News & Editorials",
                  detail: "Daily curation from the editor's desk",
                  enabled: news,
                  onToggle: setNews,
                },
                {
                  label: "Fantasy Alerts",
                  detail: "Squad deadline and injury reports",
                  enabled: fantasy,
                  onToggle: setFantasy,
                },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-lg font-semibold text-white">{item.label}</p>
                    <p className="mt-1 text-sm leading-6 text-white/55">{item.detail}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => item.onToggle((value) => !value)}
                    className={`relative h-9 w-16 rounded-full transition duration-200 ${
                      item.enabled ? "bg-[#ff8f86]" : "bg-white/12"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-7 w-7 rounded-full bg-white transition duration-200 ${
                        item.enabled ? "left-8" : "left-1"
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={!displayName.trim() || !favoriteTeamSlug}
            onClick={() => {
              updateAuthProfile({
                name: displayName.trim(),
                preferredTeamSlug: favoriteTeamSlug,
                setupComplete: true,
                notifications: {
                  liveMatches,
                  news,
                  fantasy,
                },
              });
              router.replace(nextPath);
            }}
            className="w-full rounded-full bg-[#ff7568] px-5 py-4 text-lg font-black uppercase tracking-[0.08em] text-[#180908] disabled:opacity-50"
          >
            Complete Setup »
          </button>
        </section>
      </div>
    </main>
  );
}
