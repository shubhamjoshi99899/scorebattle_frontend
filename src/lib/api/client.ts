import type { ApiErrorShape, ApiResponse } from "@/types/api";

type RequestOptions = RequestInit & {
  next?: {
    revalidate?: number;
    tags?: string[];
  };
};

export class ApiClientError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
  }
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000";

async function parseJson<T>(response: Response): Promise<T | null> {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export async function fetchJson<T>(
  path: string,
  options?: RequestOptions,
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      Accept: "application/json",
      ...options?.headers,
    },
  });

  const payload = await parseJson<ApiResponse<T> | ApiErrorShape>(response);

  if (!response.ok) {
    const message =
      (payload as ApiErrorShape | null)?.message ??
      `Request failed with status ${response.status}`;
    throw new ApiClientError(message, response.status);
  }

  const wrapped = payload as ApiResponse<T> | null;

  if (wrapped && "data" in wrapped && wrapped.data !== undefined) {
    return wrapped.data as T;
  }

  return (payload as T | null) as T;
}
