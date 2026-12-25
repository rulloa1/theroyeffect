import { describe, expect, it } from "vitest";
import { missingClientEnv } from "../require-client-env";

const complete = {
  VITE_SUPABASE_URL: "https://example.supabase.co",
  VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_example",
};

describe("missingClientEnv", () => {
  it("accepts a complete environment", () => {
    expect(missingClientEnv(complete)).toEqual([]);
  });

  it("reports every absent variable", () => {
    expect(missingClientEnv({})).toEqual(["VITE_SUPABASE_URL", "VITE_SUPABASE_PUBLISHABLE_KEY"]);
  });

  it("treats a blank value as missing", () => {
    expect(missingClientEnv({ ...complete, VITE_SUPABASE_URL: " " })).toEqual([
      "VITE_SUPABASE_URL",
    ]);
  });
});
