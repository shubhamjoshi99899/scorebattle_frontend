"use client";

import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { useState } from "react";

import { normalizeApiError } from "@/api/client/errors";
import { TeamsStoreBootstrap } from "@/providers/TeamsStoreBootstrap";
import { logger } from "@/utils/logger";

function logQueryError(prefix: "[query:error]" | "[mutation:error]", error: unknown) {
  const normalized = normalizeApiError(error);
  const parts = [
    prefix,
    normalized.message,
    normalized.status ? `(status: ${normalized.status})` : "",
    normalized.code ? `(code: ${normalized.code})` : "",
  ].filter(Boolean);

  logger.error(parts.join(" "));
}

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({
          onError: (error) => logQueryError("[query:error]", error),
        }),
        mutationCache: new MutationCache({
          onError: (error) => logQueryError("[mutation:error]", error),
        }),
        defaultOptions: {
          queries: {
            retry: 1,
            refetchOnWindowFocus: false,
            staleTime: 15_000,
            gcTime: 5 * 60_000,
          },
          mutations: {
            retry: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={client}>
      <TeamsStoreBootstrap />
      {children}
    </QueryClientProvider>
  );
}
