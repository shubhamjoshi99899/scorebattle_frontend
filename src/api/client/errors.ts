import type { ApiErrorResponse, AppError } from "@/types/api/common";

export function normalizeApiError(
  error: unknown,
  fallbackMessage = "Something went wrong",
): AppError {
  if (error instanceof Error) {
    return {
      message: error.message || fallbackMessage,
      details: "cause" in error ? error.cause : undefined,
    };
  }

  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof (error as { message?: unknown }).message === "string"
  ) {
    const source = error as {
      message: string;
      status?: number;
      code?: string;
      details?: unknown;
    };

    return {
      message: source.message,
      status: source.status,
      code: source.code,
      details: source.details,
    };
  }

  if (error && typeof error === "object") {
    const payload = error as ApiErrorResponse;
    if (payload.message) {
      return {
        message: payload.message,
        code: payload.code ?? undefined,
        details: payload.details,
      };
    }
  }

  return { message: fallbackMessage };
}
