import { createRemoteJWKSet, jwtVerify } from "jose";

const SUPABASE_URL = (
  process.env["SUPABASE_URL"] ||
  process.env["VITE_SUPABASE_URL"] ||
  (import.meta.env["VITE_SUPABASE_URL"] as string)
).replace(/\/$/, "");

export const MCP_ISSUER = `${SUPABASE_URL}/auth/v1`;
export const MCP_METADATA_PATH = "/.well-known/oauth-protected-resource";

const jwks = createRemoteJWKSet(new URL(`${MCP_ISSUER}/.well-known/jwks.json`));

type KeySource = Parameters<typeof jwtVerify>[1];

/**
 * True when the request carries a valid OAuth access token from Supabase Auth.
 * Ordinary site sessions have no `client_id`, so a copied browser session is
 * not accepted as a delegated token.
 */
export async function isAuthorized(
  request: Request,
  keys: KeySource | typeof jwks = jwks,
): Promise<boolean> {
  const token = /^Bearer (.+)$/i.exec(request.headers.get("authorization") ?? "")?.[1];
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, keys as typeof jwks, {
      issuer: MCP_ISSUER,
      audience: "authenticated",
      algorithms: ["ES256", "RS256", "EdDSA"],
      requiredClaims: ["exp", "sub"],
      clockTolerance: 30,
    });
    return Boolean(payload["client_id"] || payload["azp"]);
  } catch {
    return false;
  }
}
