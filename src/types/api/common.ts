export type ApiResponse<T> = {
  status?: string | null;
  data?: T | null;
  timestamp?: string | null;
};

export type ApiErrorResponse = {
  status?: string | null;
  message?: string | null;
  code?: string | null;
  details?: unknown;
  timestamp?: string | null;
};

export type AppError = {
  message: string;
  code?: string;
  status?: number;
  details?: unknown;
};
