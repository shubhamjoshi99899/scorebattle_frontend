"use client";

import { io, type Socket } from "socket.io-client";

let socketSingleton: Socket | null = null;

export function getSocketClient(): Socket | null {
  if (typeof window === "undefined") {
    return null;
  }

  if (!socketSingleton) {
    const url =
      process.env.NEXT_PUBLIC_SOCKET_URL ??
      process.env.NEXT_PUBLIC_API_BASE_URL ??
      "http://localhost:3000";

    socketSingleton = io(url, {
      autoConnect: false,
      transports: ["websocket", "polling"],
    });
  }

  if (!socketSingleton.connected) {
    socketSingleton.connect();
  }

  return socketSingleton;
}
