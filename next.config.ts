import type { NextConfig } from "next";
import nextPwa from "next-pwa";
import defaultCache from "next-pwa/cache.js";

const withPWA = nextPwa({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  register: true,
  runtimeCaching: [
    {
      urlPattern: ({ url }: { url: URL }) =>
        ["/matches", "/points-table"].some(
          (pathname) =>
            url.pathname === pathname || url.pathname.startsWith(`${pathname}/`),
        ),
      handler: "NetworkFirst",
      method: "GET",
      options: {
        cacheName: "ipl-api-cache",
        expiration: {
          maxEntries: 32,
          maxAgeSeconds: 5 * 60,
        },
        networkTimeoutSeconds: 5,
      },
    },
    ...defaultCache,
  ],
});

const nextConfig: NextConfig = {
  typedRoutes: true,
    turbopack: {}, 
};

export default withPWA(nextConfig);
