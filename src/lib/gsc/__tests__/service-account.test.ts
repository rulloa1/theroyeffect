import { decodeJwt, exportPKCS8, generateKeyPair } from "jose";
import { afterEach, expect, it, vi } from "vitest";
import { getSearchConsoleToken } from "@/lib/gsc/service-account.server";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("does not echo a malformed key", async () => {
  vi.stubEnv("GOOGLE_SERVICE_ACCOUNT_JSON", "super-secret");
  await expect(getSearchConsoleToken()).rejects.toThrow(/^(?!.*super-secret)/);
});

it("exchanges a signed assertion for a token and caches it", async () => {
  const { privateKey } = await generateKeyPair("RS256", { extractable: true });
  vi.stubEnv(
    "GOOGLE_SERVICE_ACCOUNT_JSON",
    JSON.stringify({
      client_email: "bot@example.iam.gserviceaccount.com",
      private_key: await exportPKCS8(privateKey),
    }),
  );
  const fetchMock = vi.fn(async (_url: string, _init: RequestInit) =>
    Response.json({ access_token: "ya29.test", expires_in: 3600 }),
  );
  vi.stubGlobal("fetch", fetchMock);

  await expect(getSearchConsoleToken()).resolves.toBe("ya29.test");
  await expect(getSearchConsoleToken()).resolves.toBe("ya29.test");
  expect(fetchMock).toHaveBeenCalledTimes(1);

  const assertion = (fetchMock.mock.calls[0]![1].body as URLSearchParams).get("assertion")!;
  expect(decodeJwt(assertion)).toMatchObject({
    iss: "bot@example.iam.gserviceaccount.com",
    aud: "https://oauth2.googleapis.com/token",
    scope: "https://www.googleapis.com/auth/webmasters.readonly",
  });
});
