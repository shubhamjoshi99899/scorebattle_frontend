import type { Route } from "next";

export function resolveSafeNextPath(value?: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/" as Route;
  }

  return value as Route;
}

export function authHref(
  mode: "login" | "signup",
  nextPath: string,
) {
  return `/auth/${mode}?next=${encodeURIComponent(resolveSafeNextPath(nextPath))}` as Route;
}

export function authLoginHref(nextPath: string) {
  return authHref("login", nextPath);
}

export function authSetupHref(nextPath: string) {
  return `/auth/setup?next=${encodeURIComponent(resolveSafeNextPath(nextPath))}` as Route;
}
