"use client";

import type { ProfileDto } from "@/types/api/profile";

const AUTH_STORAGE_KEY = "ipl-live:auth-session";
const AUTH_EVENT = "ipl-live-auth-change";

export type AuthSession = {
  user: ProfileDto;
  provider: "google";
  signedInAt: string;
};

type GoogleCredentialPayload = {
  sub?: string;
  name?: string;
  email?: string;
  picture?: string;
};

function canUseStorage() {
  return typeof window !== "undefined";
}

function dispatchAuthEvent() {
  if (canUseStorage()) {
    window.dispatchEvent(new Event(AUTH_EVENT));
  }
}

function decodeBase64Url(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), "=");

  return window.atob(padded);
}

function parseGoogleCredential(credential: string): GoogleCredentialPayload | null {
  const payload = credential.split(".")[1];

  if (!payload) {
    return null;
  }

  try {
    return JSON.parse(decodeBase64Url(payload)) as GoogleCredentialPayload;
  } catch {
    return null;
  }
}

export function readAuthSession() {
  if (!canUseStorage()) {
    return null;
  }

  const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as AuthSession;
  } catch {
    return null;
  }
}

export function writeAuthSession(session: AuthSession) {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  dispatchAuthEvent();
}

export function clearAuthSession() {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.removeItem(AUTH_STORAGE_KEY);
  dispatchAuthEvent();
}

export function updateAuthProfile(patch: Partial<ProfileDto>) {
  const current = readAuthSession();
  if (!current) {
    return null;
  }

  const nextSession: AuthSession = {
    ...current,
    user: {
      ...current.user,
      ...patch,
    },
  };

  writeAuthSession(nextSession);
  return nextSession;
}

export function createGoogleSession(credential: string) {
  const payload = parseGoogleCredential(credential);

  if (!payload?.sub) {
    return null;
  }

  const current = readAuthSession();
  const existing = current?.user;

  const session: AuthSession = {
    provider: "google",
    signedInAt: new Date().toISOString(),
    user: {
      id: existing?.id ?? `google-${payload.sub}`,
      name: existing?.name ?? payload.name ?? "IPL Fan",
      email: existing?.email ?? payload.email ?? null,
      avatarUrl: existing?.avatarUrl ?? payload.picture ?? null,
      avatarSeed: existing?.avatarSeed ?? (payload.name ?? payload.email ?? "fan").toLowerCase(),
      credits: existing?.credits ?? 260,
      provider: "google",
      preferredTeamSlug: existing?.preferredTeamSlug ?? null,
      setupComplete: existing?.setupComplete ?? false,
      notifications: existing?.notifications ?? {
        liveMatches: true,
        news: true,
        fantasy: false,
      },
    },
  };

  writeAuthSession(session);
  return session;
}

export function subscribeAuthSession(onStoreChange: () => void) {
  if (!canUseStorage()) {
    return () => undefined;
  }

  const handleStorage = (event: StorageEvent) => {
    if (!event.key || event.key === AUTH_STORAGE_KEY) {
      onStoreChange();
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(AUTH_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(AUTH_EVENT, onStoreChange);
  };
}
