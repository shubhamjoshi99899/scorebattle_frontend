export type ApiResponse<T> = {
  status?: string | null;
  data?: T | null;
  timestamp?: string | Date | null;
};

export type ApiErrorShape = {
  status?: string;
  message?: string;
  error?: string;
  timestamp?: string;
};
