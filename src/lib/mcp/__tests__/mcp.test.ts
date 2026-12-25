import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from "jose";
import { beforeAll, describe, expect, it, vi } from "vitest";

vi.hoisted(() => {
  process.env["SUPABASE_URL"] = "https://auth.test";
});

import { handleMcpRequest } from "@/lib/mcp";
import { isAuthorized } from "@/lib/mcp/auth.server";

const call = (body: unknown, headers: Record<string, string> = {}) =>
  new Request("https://site.test/mcp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      ...headers,
    },
    body: JSON.stringify(body),
  });

const rpc = async (method: string, params: unknown = {}) => {
  const response = await handleMcpRequest(
    call({ jsonrpc: "2.0", id: 1, method, params }),
    async () => true,
  );
  expect(response.status).toBe(200);
  return ((await response.json()) as { result: Record<string, any> }).result; // eslint-disable-line @typescript-eslint/no-explicit-any
};

describe("handleMcpRequest", () => {
  it("challenges callers without a token", async () => {
    const response = await handleMcpRequest(call({}));
    expect(response.status).toBe(401);
    expect(response.headers.get("www-authenticate")).toBe(
      'Bearer resource_metadata="https://site.test/.well-known/oauth-protected-resource"',
    );
  });

  it("lists the three tools with their schemas", async () => {
    const { tools } = await rpc("tools/list");
    expect(tools.map((t: { name: string }) => t.name).sort()).toEqual([
      "get_service",
      "list_services",
      "send_inquiry",
    ]);
    const inquiry = tools.find((t: { name: string }) => t.name === "send_inquiry");
    expect(inquiry.inputSchema.required).toEqual(["name", "email", "message"]);
  });

  it("runs a tool, and reports an unknown service as a tool error", async () => {
    const listed = await rpc("tools/call", { name: "list_services", arguments: {} });
    expect(listed["structuredContent"].tiers.length).toBeGreaterThan(0);
    const missing = await rpc("tools/call", { name: "get_service", arguments: { name: "zzz" } });
    expect(missing["isError"]).toBe(true);
    expect(missing["content"][0].text).toContain('No service named "zzz"');
  });
});

describe("isAuthorized", () => {
  let sign: (claims: Record<string, unknown>, issuer?: string, exp?: string) => Promise<Request>;
  let keys: ReturnType<typeof createLocalJWKSet>;

  beforeAll(async () => {
    const pair = await generateKeyPair("ES256");
    keys = createLocalJWKSet({ keys: [{ ...(await exportJWK(pair.publicKey)), alg: "ES256" }] });
    sign = async (claims, issuer = "https://auth.test/auth/v1", exp = "5m") => {
      const token = await new SignJWT({ aud: "authenticated", sub: "user-1", ...claims })
        .setProtectedHeader({ alg: "ES256" })
        .setIssuer(issuer)
        .setExpirationTime(exp)
        .sign(pair.privateKey);
      return call({}, { Authorization: `Bearer ${token}` });
    };
  });

  it("accepts an OAuth client token", async () => {
    expect(await isAuthorized(await sign({ client_id: "claude" }), keys)).toBe(true);
  });

  it("rejects ordinary sessions and tokens with the wrong issuer, audience or expiry", async () => {
    const client = { client_id: "claude" };
    expect(await isAuthorized(await sign({}), keys)).toBe(false);
    expect(await isAuthorized(await sign(client, "https://evil.test/auth/v1"), keys)).toBe(false);
    expect(await isAuthorized(await sign({ ...client, aud: "other" }), keys)).toBe(false);
    expect(await isAuthorized(await sign(client, undefined, "-5m"), keys)).toBe(false);
  });
});
