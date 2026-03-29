declare module "next-pwa" {
  import type { NextConfig } from "next";

  type RuntimeCaching = Array<Record<string, unknown>>;

  type PwaOptions = {
    dest: string;
    disable?: boolean;
    register?: boolean;
    runtimeCaching?: RuntimeCaching;
  };

  export default function nextPwa(options: PwaOptions): (
    config: NextConfig,
  ) => NextConfig;
}

declare module "next-pwa/cache.js" {
  const defaultCache: Array<Record<string, unknown>>;
  export default defaultCache;
}
