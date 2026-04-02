"use client";

import { useSyncExternalStore } from "react";

import { readAuthSession, subscribeAuthSession } from "@/lib/auth/session";

export function useAuthSession() {
  return useSyncExternalStore(
    subscribeAuthSession,
    readAuthSession,
    () => null,
  );
}
