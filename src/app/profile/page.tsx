"use client";

import { useMemo } from "react";
import Link from "next/link";

import { AuthRequiredCard } from "@/components/auth/AuthRequiredCard";
import { EmptyState } from "@/components/common/EmptyState";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Skeleton } from "@/components/common/Skeleton";
import { useAuthSession } from "@/hooks/useAuthSession";
import { useRooms } from "@/hooks/queries/useRooms";
import type { Room } from "@/types/room";

function getInitials(name?: string | null) {
  return (name ?? "IPL")
    .split(" ")
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function getFavoriteGameType(rooms: Room[]) {
  const counts = rooms.reduce<Record<string, number>>((accumulator, room) => {
    accumulator[room.gameType] = (accumulator[room.gameType] ?? 0) + 1;
    return accumulator;
  }, {});

  const favorite = Object.entries(counts).sort((left, right) => right[1] - left[1])[0]?.[0];
  if (favorite === "FINAL_SCORE") return "Final Score";
  if (favorite === "LAST_DIGIT") return "Last Digit";
  if (favorite === "WICKETS") return "Wickets";
  return "No games yet";
}

export default function ProfilePage() {
  const session = useAuthSession();
  const roomsQuery = useRooms();
  const profile = session?.user ?? null;

  const joinedRooms = useMemo(() => {
    const userId = profile?.id;
    if (!userId) return [];
    return (roomsQuery.data ?? []).filter((room) =>
      room.participants.some((participant) => participant.id === userId),
    );
  }, [profile?.id, roomsQuery.data]);

  const stats = useMemo(() => {
    const userName = profile?.name;
    const completed = joinedRooms.filter((room) => room.status === "COMPLETED");
    const live = joinedRooms.filter((room) => room.status === "LIVE");
    const open = joinedRooms.filter((room) => room.status === "OPEN");
    const wins = completed.filter((room) => room.result?.winnerName === userName).length;
    const totalWon = completed.reduce((accumulator, room) => {
      return room.result?.winnerName === userName
        ? accumulator + (room.result?.creditsWon ?? 0)
        : accumulator;
    }, 0);

    return {
      joined: joinedRooms.length,
      live: live.length,
      open: open.length,
      wins,
      totalWon,
      favoriteGameType: getFavoriteGameType(joinedRooms),
    };
  }, [joinedRooms, profile?.name]);

  const recentRooms = useMemo(() => {
    return [...joinedRooms]
      .sort((left, right) => {
        const leftTime = left.createdAt ? new Date(left.createdAt).getTime() : 0;
        const rightTime = right.createdAt ? new Date(right.createdAt).getTime() : 0;
        return rightTime - leftTime;
      })
      .slice(0, 4);
  }, [joinedRooms]);

  if (!session) {
    return (
      <main>
        <AuthRequiredCard
          title="Unlock your profile"
          description="Sign in with Google to view your credits, room history, and preferences."
          nextPath="/profile"
        />
      </main>
    );
  }

  if (!profile?.setupComplete) {
    return (
      <main>
        <AuthRequiredCard
          title="Finish your profile setup"
          description="Pick your squad and alert preferences to unlock the profile screen."
          nextPath="/auth/setup?next=/profile"
        />
      </main>
    );
  }

  if (roomsQuery.isLoading) {
    return (
      <main className="space-y-5">
        <Skeleton className="h-40 rounded-[30px]" />
        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
        </div>
        <Skeleton className="h-52 rounded-[30px]" />
      </main>
    );
  }

  if (roomsQuery.isError) {
    return (
      <main>
        <EmptyState
          title="Profile unavailable"
          description="We could not load your profile right now."
          ctaHref="/rooms"
          ctaLabel="Browse Rooms"
        />
      </main>
    );
  }

  return (
    <main className="space-y-5">
      <section className="card-elevated overflow-hidden rounded-[30px] p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-[22px] bg-[radial-gradient(circle_at_top,#4e6276,#202b38)] text-lg font-black text-white ring-1 ring-inset ring-white/10">
              {profile?.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={profile.avatarUrl} alt={profile.name} className="h-full w-full object-cover" />
              ) : (
                getInitials(profile?.name)
              )}
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
                Your Profile
              </p>
              <h1 className="mt-1 text-xl font-black italic tracking-tight text-white">
                {profile?.name ?? "IPL Fan"}
              </h1>
              <p className="mt-1 text-sm text-muted">
                Keep track of credits, wins, and joined prediction rooms.
              </p>
              {profile?.email ? <p className="mt-1 text-xs text-white/45">{profile.email}</p> : null}
            </div>
          </div>
          <div className="rounded-2xl bg-white/[0.04] px-4 py-3 text-right">
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Credits</p>
            <p className="mt-1 text-2xl font-bold text-text">{profile?.credits ?? 0}</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/[0.04] p-4">
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Joined Rooms</p>
            <p className="mt-2 text-2xl font-bold text-text">{stats.joined}</p>
          </div>
          <div className="rounded-2xl bg-white/[0.04] p-4">
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Wins</p>
            <p className="mt-2 text-2xl font-bold text-text">{stats.wins}</p>
          </div>
          <div className="rounded-2xl bg-white/[0.04] p-4">
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Live Rooms</p>
            <p className="mt-2 text-2xl font-bold text-text">{stats.live}</p>
          </div>
          <div className="rounded-2xl bg-white/[0.04] p-4">
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Credits Won</p>
            <p className="mt-2 text-2xl font-bold text-accent">{stats.totalWon}</p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <article className="card-surface rounded-[28px] p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#ff8b7a]">
            Favorite Mode
          </p>
          <p className="mt-3 text-lg font-semibold text-text">{stats.favoriteGameType}</p>
          <p className="mt-2 text-sm leading-6 text-muted">
            Your most-played prediction format across joined rooms.
          </p>
        </article>

        <article className="card-surface rounded-[28px] p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7fb3ff]">
            Open Games
          </p>
          <p className="mt-3 text-lg font-semibold text-text">{stats.open} rooms waiting</p>
          <p className="mt-2 text-sm leading-6 text-muted">
            Join an open room or create a new one for the next fixture.
          </p>
          <Link
            href="/create-room"
            prefetch
            className="mt-4 inline-flex rounded-full bg-white/[0.06] px-4 py-2 text-sm font-semibold text-text transition duration-200 hover:bg-white/[0.1]"
          >
            Create Room
          </Link>
        </article>
      </section>

      <section className="space-y-3">
        <SectionHeader
          title="Recent Activity"
          subtitle="Your latest rooms and prediction outcomes."
          rightSlot={
            <Link
              href="/rooms"
              prefetch
              className="text-xs font-semibold uppercase tracking-[0.18em] text-accent"
            >
              View All
            </Link>
          }
        />

        {recentRooms.length ? (
          <div className="space-y-3">
            {recentRooms.map((room) => {
              const isWinner = room.result?.winnerName === profile?.name;
              return (
                <Link
                  key={room.id}
                  href={`/room/${room.id}`}
                  prefetch
                  className="card-surface block rounded-[24px] p-4 transition duration-200 hover:bg-white/[0.06]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                        {room.status}
                      </p>
                      <h2 className="mt-1 text-base font-semibold text-text">{room.matchLabel}</h2>
                      <p className="mt-1 text-sm text-muted">
                        {room.gameType.replaceAll("_", " ")} • {room.entryCredits} credits entry
                      </p>
                    </div>
                    <div
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] ${
                        room.status === "COMPLETED" && isWinner
                          ? "bg-accent/15 text-accent"
                          : "bg-white/[0.05] text-muted"
                      }`}
                    >
                      {room.status === "COMPLETED" ? (isWinner ? "Won" : "Closed") : room.status}
                    </div>
                  </div>

                  {room.result ? (
                    <p className="mt-3 text-sm leading-6 text-text">
                      {room.result.finalOutcome ?? "Result settled"}
                    </p>
                  ) : (
                    <p className="mt-3 text-sm leading-6 text-muted">
                      Pot size {room.potSize} credits • {room.participants.length}/{room.maxPlayers} joined
                    </p>
                  )}
                </Link>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="No activity yet"
            description="Join your first prediction room to start building a profile history."
            ctaHref="/rooms"
            ctaLabel="Browse Rooms"
          />
        )}
      </section>
    </main>
  );
}
