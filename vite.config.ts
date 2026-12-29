import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig, loadEnv } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { sentryVitePlugin } from "@sentry/vite-plugin";
import { requireClientEnv } from "./src/lib/build/require-client-env";

// Load non-VITE_ env vars into process.env for server-side code only.
// These are NOT injected into the client bundle.
// VITE_ vars must stay out: NODE_ENV is "production" for every build, and
// process.env outranks .env files, so copying them would put the live Stripe key
// from .env.production into staging and development builds.
const serverEnv = loadEnv(process.env["NODE_ENV"] ?? "development", process.cwd(), "");
for (const [name, value] of Object.entries(serverEnv)) {
  if (!name.startsWith("VITE_")) process.env[name] = value;
}

export default defineConfig(({ command }) => ({
  server: {
    host: "0.0.0.0",
    port: 3000,
  },
  build: {
    // Needed for readable Sentry stack traces; maps are uploaded and then
    // deleted by @sentry/vite-plugin in CI so they are never served publicly.
    sourcemap: true,
  },
  css: { transformer: "lightningcss" as const },
  plugins: [
    requireClientEnv(),
    tailwindcss(),
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    tanstackStart({
      // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
      server: { entry: "server" },
      importProtection: {
        behavior: "error",
        client: { files: ["**/server/**"], specifiers: ["server-only"] },
      },
    }),
    // Builds the Cloudflare Worker in .output; see wrangler.toml. Vercel is only
    // used for private previews and needs its own output format.
    ...(command === "build"
      ? [
          // Bundling every dependency avoids Vercel's file tracing, which misses
          // part of tslib and makes each page return a 500.
          nitro(
            process.env["VERCEL"]
              ? { preset: "vercel", noExternals: true }
              : { preset: "cloudflare-module" },
          ),
        ]
      : []),
    viteReact(),
    // Only active in CI, where SENTRY_AUTH_TOKEN is provided.
    ...(process.env["SENTRY_AUTH_TOKEN"] &&
    process.env["SENTRY_ORG"] &&
    process.env["SENTRY_PROJECT"]
      ? [
          sentryVitePlugin({
            org: process.env["SENTRY_ORG"],
            project: process.env["SENTRY_PROJECT"],
            authToken: process.env["SENTRY_AUTH_TOKEN"],
            ...(process.env["SENTRY_RELEASE"]
              ? { release: { name: process.env["SENTRY_RELEASE"] } }
              : {}),
            sourcemaps: { filesToDeleteAfterUpload: ["**/*.map"] },
            telemetry: false,
          }),
        ]
      : []),
  ],
  resolve: {
    dedupe: ["react", "react-dom", "@tanstack/react-query", "@tanstack/query-core"],
    alias: {
      "@": path.resolve(process.cwd(), "./src"),
      "entities/lib/decode.js": path.resolve(process.cwd(), "node_modules/entities/lib/decode.js"),
      "entities/lib/encode.js": path.resolve(process.cwd(), "node_modules/entities/lib/encode.js"),
      entities: path.resolve(process.cwd(), "node_modules/entities"),
      // tslib's CJS entry breaks ESM interop in the Worker bundle
      // (pdf-lib crashes on `__extends` being undefined). Force the ESM build.
      tslib: path.resolve(process.cwd(), "node_modules/tslib/tslib.es6.mjs"),
    },
  },
}));
