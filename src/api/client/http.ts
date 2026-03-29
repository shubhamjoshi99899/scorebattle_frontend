import { applyRequestInterceptors, applyResponseInterceptors, type RequestConfig } from "@/api/client/interceptors";
import { normalizeApiError } from "@/api/client/errors";
import type { ApiErrorResponse, ApiResponse } from "@/types/api/common";
import { env } from "@/utils/env";

type HttpOptions = Omit<RequestConfig, "url">;

async function parseResponse<T>(
  response: Response,
): Promise<ApiResponse<T> | ApiErrorResponse | null> {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text) as ApiResponse<T> | ApiErrorResponse;
  } catch {
    return null;
  }
}

async function request<T>(path: string, options?: HttpOptions): Promise<T> {
  const controller = new AbortController();
  const timeoutMs = options?.timeoutMs ?? 8000;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const config = await applyRequestInterceptors({
      ...options,
      url: `${env.apiBaseUrl}${path}`,
      signal: controller.signal,
    });

    const response = await fetch(config.url, config);
    const intercepted = await applyResponseInterceptors(response);
    const payload = await parseResponse<T>(intercepted);

    if (!intercepted.ok) {
      throw normalizeApiError(payload, `Request failed with ${intercepted.status}`);
    }

    const wrapped = payload as ApiResponse<T> | null;

    if (wrapped && "data" in wrapped && wrapped.data !== undefined) {
      return wrapped.data as T;
    }

    return payload as T;
  } catch (error) {
    throw normalizeApiError(error);
  } finally {
    clearTimeout(timeoutId);
  }
}

export const httpClient = {
  get: <T>(path: string, options?: HttpOptions) => request<T>(path, { ...options, method: "GET" }),
};
