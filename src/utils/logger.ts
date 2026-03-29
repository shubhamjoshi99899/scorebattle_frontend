import { env } from "@/utils/env";

export const logger = {
  debug: (...args: unknown[]) => {
    if (env.isDev) {
      console.debug(...args);
    }
  },
  error: (...args: unknown[]) => {
    if (env.isDev) {
      console.error(...args);
    }
  },
};
