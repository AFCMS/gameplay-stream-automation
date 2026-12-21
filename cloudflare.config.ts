import { bindings, defineConfig } from "cf/config";
import { loadEnv } from "vite";

import * as entrypoint from "./worker/index.ts" with { type: "cf-worker" };

export default defineConfig(({ mode = "production" }) => {
  const isLocal = mode === "development";
  const { VITE_APP_ORIGIN } = loadEnv(mode, ".", "VITE_APP_ORIGIN");

  return {
    worker: {
      name: "gameplay-stream-automation",
      compatibilityDate: "2026-10-08",
      entrypoint,
      observability: {
        enabled: false,
      },
      assets: {
        notFoundHandling: "single-page-application",
        runWorkerFirst: ["/auth/*", "/api/*"],
      },
      env: {
        // v2 reads local file overrides only for bindings declared as secrets.
        APP_ORIGIN: isLocal ? bindings.secret() : bindings.text(VITE_APP_ORIGIN),
        GOOGLE_CLIENT_ID: isLocal
          ? bindings.secret()
          : bindings.text(
              "845103940538-6lfie6m5eddbvsevaheebirb9crnb1io.apps.googleusercontent.com",
            ),
        GOOGLE_CLIENT_SECRET: bindings.secret(),
        COOKIE_ENCRYPTION_KEY: bindings.secret(),
      },
    },
  };
});
