import type { Plugin } from "vite";

/**
 * Client variables the site cannot run without. Vite inlines a missing one as
 * `undefined` and still exits 0, and the Supabase client then falls back to a
 * mock, so without this check a broken build deploys green.
 */
export const REQUIRED_CLIENT_ENV = ["VITE_SUPABASE_URL", "VITE_SUPABASE_PUBLISHABLE_KEY"] as const;

export function missingClientEnv(env: Record<string, unknown>): string[] {
  return REQUIRED_CLIENT_ENV.filter((name) => {
    const value = env[name];
    return typeof value !== "string" || value.trim() === "";
  });
}

/** Fails `vite build` when a required client variable is absent. Dev is unaffected. */
export function requireClientEnv(): Plugin {
  return {
    name: "require-client-env",
    apply: "build",
    configResolved(config) {
      const missing = missingClientEnv(config.env);
      if (missing.length > 0) {
        throw new Error(
          `Missing required client environment variables: ${missing.join(", ")}. ` +
            "Restore them in .env (see docs/env-handling.md); without them sign-in is broken.",
        );
      }
    },
  };
}
