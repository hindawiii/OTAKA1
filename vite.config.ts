import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import type { ConfigEnv } from "vite";

const isVercel = Boolean(process.env.VERCEL);

const NITRO_IGNORED_WARNING_CODES = new Set([
  "EVAL",
  "CIRCULAR_DEPENDENCY",
  "THIS_IS_UNDEFINED",
  "EMPTY_BUNDLE",
]);

type RollupWarnLike = { code?: string; message?: string; id?: string };

function shouldSuppressWarning(warning: RollupWarnLike): boolean {
  return (
    warning.code === "MODULE_LEVEL_DIRECTIVE" &&
    Boolean(warning.message?.includes('"use client"')) &&
    Boolean(warning.id?.includes("node_modules"))
  );
}

const nitroOptions = {
  ...(isVercel ? { preset: "vercel" } : {}),
  // Runtime Nitro supports rollupConfig.onwarn even though the wrapper's d.ts narrows nitro options.
  rollupConfig: {
    onwarn(warning: RollupWarnLike, warn: (warning: RollupWarnLike) => void) {
      if (
        shouldSuppressWarning(warning) ||
        (warning.code && NITRO_IGNORED_WARNING_CODES.has(warning.code))
      ) {
        return;
      }
      warn(warning);
    },
  },
} as NonNullable<Parameters<typeof defineConfig>[0]> extends { nitro?: infer N }
  ? Exclude<N, boolean | undefined>
  : never;

export default (env: ConfigEnv) =>
  defineConfig({
    tanstackStart: {
      server: { entry: "server" },
      // Disable route auto-splitting in dev to avoid fragile circular `?tsr-split=component`
      // lazy imports over the preview proxy; production builds stay split into Rollup chunks.
      ...(env.command === "serve"
        ? {
            router: {
              codeSplittingOptions: {
                defaultBehavior: [],
              },
            },
          }
        : {}),
    },
    nitro: nitroOptions,
    vite: {
      build: {
        rollupOptions: {
          onwarn(warning, defaultHandler) {
            if (shouldSuppressWarning(warning)) return;
            defaultHandler(warning);
          },
        },
      },
      server: {
        host: "0.0.0.0",
        port: 3000,
        allowedHosts: true,
        hmr: process.env.DISABLE_HMR !== "true",
      },
    },
  })(env);
