import { afterEach, describe, expect, it, vi } from "vitest";
import { createStripeClient, getStripeSecretKey } from "@/lib/stripe.server";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("getStripeSecretKey", () => {
  it("rejects a key from the other mode", () => {
    vi.stubEnv("STRIPE_LIVE_API_KEY", "sk_test_123");
    expect(() => getStripeSecretKey("live")).toThrow("live-mode secret key");
  });

  it("rejects a value that is not a Stripe key, without echoing it", () => {
    vi.stubEnv("STRIPE_LIVE_API_KEY", "old-connection-key");
    expect(() => getStripeSecretKey("live")).toThrow(/^(?!.*old-connection-key)/);
  });
});

describe("createStripeClient", () => {
  it("calls Stripe directly with the secret key", async () => {
    vi.stubEnv("STRIPE_SANDBOX_API_KEY", "sk_test_123");
    const fetchMock = vi.fn(async (_url: string | URL, _init?: RequestInit) =>
      Response.json({ id: "cus_1" }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await createStripeClient("sandbox").customers.retrieve("cus_1");

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(String(url)).toBe("https://api.stripe.com/v1/customers/cus_1");
    expect(new Headers(init?.headers).get("authorization")).toBe("Bearer sk_test_123");
  });
});
