"use client";

import { useEffect, useRef, useState } from "react";

import { createGoogleSession, type AuthSession } from "@/lib/auth/session";
import { env } from "@/utils/env";

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
            auto_select?: boolean;
            cancel_on_tap_outside?: boolean;
          }) => void;
          prompt: (listener?: (notification: {
            isNotDisplayed?: () => boolean;
            isSkippedMoment?: () => boolean;
            isDismissedMoment?: () => boolean;
          }) => void) => void;
        };
      };
    };
  }
}

type GoogleAuthButtonProps = {
  label?: string;
  onSuccess: (session: AuthSession) => void;
};

export function GoogleAuthButton({
  label = "Continue with Google",
  onSuccess,
}: GoogleAuthButtonProps) {
  const [isReady, setIsReady] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!env.googleClientId) {
      setError("Add NEXT_PUBLIC_GOOGLE_CLIENT_ID to enable Google sign-in.");
      return;
    }

    const initialize = () => {
      if (initializedRef.current || !window.google?.accounts?.id) {
        return;
      }

      window.google.accounts.id.initialize({
        client_id: env.googleClientId,
        cancel_on_tap_outside: false,
        callback: ({ credential }) => {
          const session = createGoogleSession(credential);
          setIsPending(false);

          if (!session) {
            setError("Google sign-in could not be completed.");
            return;
          }

          setError(null);
          onSuccess(session);
        },
      });

      initializedRef.current = true;
      setIsReady(true);
    };

    if (window.google?.accounts?.id) {
      initialize();
      return;
    }

    const existing = document.getElementById("google-identity-service");
    if (existing) {
      existing.addEventListener("load", initialize, { once: true });
      return () => existing.removeEventListener("load", initialize);
    }

    const script = document.createElement("script");
    script.id = "google-identity-service";
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.addEventListener("load", initialize, { once: true });
    script.addEventListener("error", () => {
      setError("Google sign-in is unavailable right now.");
      setIsPending(false);
    });
    document.head.appendChild(script);

    return () => {
      script.removeEventListener("load", initialize);
    };
  }, [onSuccess]);

  const startGoogleSignIn = () => {
    if (!window.google?.accounts?.id || !isReady) {
      setError("Google sign-in is still loading.");
      return;
    }

    setError(null);
    setIsPending(true);
    window.google.accounts.id.prompt((notification) => {
      if (
        notification.isNotDisplayed?.() ||
        notification.isSkippedMoment?.() ||
        notification.isDismissedMoment?.()
      ) {
        setIsPending(false);
      }
    });
  };

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={startGoogleSignIn}
        disabled={!env.googleClientId || isPending}
        className="flex w-full items-center justify-center gap-3 rounded-[20px] border border-white/8 bg-white/[0.04] px-5 py-4 text-base font-semibold text-white transition duration-200 hover:bg-white/[0.07] disabled:cursor-not-allowed disabled:opacity-70"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-sm font-black text-[#202124]">
          G
        </span>
        {isPending ? "Connecting..." : label}
      </button>

      {error ? <p className="text-sm text-[#ff958a]">{error}</p> : null}
    </div>
  );
}
