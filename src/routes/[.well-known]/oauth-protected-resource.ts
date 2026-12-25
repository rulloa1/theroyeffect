import { createFileRoute } from "@tanstack/react-router";
import { MCP_ISSUER } from "@/lib/mcp/auth.server";

/** Tells MCP clients which server to sign in with (RFC 9728). */
export const Route = createFileRoute("/.well-known/oauth-protected-resource")({
  server: {
    handlers: {
      GET: ({ request }) =>
        Response.json(
          {
            resource: new URL("/mcp", request.url).href,
            authorization_servers: [MCP_ISSUER],
            bearer_methods_supported: ["header"],
            resource_name: "theroyeffect.com MCP",
          },
          { headers: { "Access-Control-Allow-Origin": "*" } },
        ),
    },
  },
});
