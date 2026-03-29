"use client";

import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { useState } from "react";

import { normalizeApiError } from "@/api/client/errors";
import { logger } from "@/utils/logger";

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({
          onError: (error) => logger.error("[query:error]", normalizeApiError(error)),
        }),
        mutationCache: new MutationCache({
          onError: (error) =>
            logger.error("[mutation:error]", normalizeApiError(error)),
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

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
