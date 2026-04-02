export const env = {
  apiBaseUrl:
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:3000",
  socketUrl: process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://127.0.0.1:3000",
  googleClientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "",
  isDev: process.env.NODE_ENV !== "production",
};

export function getAuthToken() {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem("auth_token");
}
