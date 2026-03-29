import { env, getAuthToken } from "@/utils/env";
import { logger } from "@/utils/logger";

export type RequestConfig = RequestInit & {
  url: string;
  timeoutMs?: number;
  withAuth?: boolean;
};

export async function applyRequestInterceptors(config: RequestConfig) {
  const headers = new Headers(config.headers);
  headers.set("Accept", "application/json");

  if (
    config.withAuth &&
    !headers.has("Authorization") &&
    getAuthToken()
  ) {
    headers.set("Authorization", `Bearer ${getAuthToken()}`);
  }

  const nextConfig: RequestConfig = {
    ...config,
    headers,
  };

  logger.debug("[api:request]", nextConfig.url, nextConfig.method ?? "GET");
  return nextConfig;
}

export async function applyResponseInterceptors(response: Response) {
  if (response.status === 401 || response.status === 403) {
    logger.debug("[api:auth]", response.status);
  }

  if (env.isDev) {
    logger.debug("[api:response]", response.url, response.status);
  }

  return response;
}
