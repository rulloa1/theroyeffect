import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { isAuthorized, MCP_METADATA_PATH } from "./auth.server";
import { registerGetService } from "./tools/get-service";
import { registerListServices } from "./tools/list-services";
import { registerSendInquiry } from "./tools/send-inquiry";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "Authorization, Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version",
  "Access-Control-Expose-Headers": "WWW-Authenticate",
};

function createServer() {
  const server = new McpServer(
    { name: "pixel-perfect-capture", title: "Pixel Perfect Capture", version: "0.1.0" },
    {
      instructions:
        "Tools for theroyeffect.com, the studio site of designer and no-code developer Rory Ulloa. Use `list_services` and `get_service` to answer questions about services, pricing tiers and add-ons, and `send_inquiry` to send Rory a new project inquiry on the user's behalf.",
    },
  );
  registerListServices(server);
  registerGetService(server);
  registerSendInquiry(server);
  return server;
}

const reply = (status: number, error: string, headers: Record<string, string> = {}) =>
  Response.json({ error }, { status, headers: { ...CORS, ...headers } });

/** Stateless MCP over streamable HTTP: every request gets its own server. */
export async function handleMcpRequest(
  request: Request,
  authorize: (request: Request) => Promise<boolean> = isAuthorized,
): Promise<Response> {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (!(await authorize(request))) {
    const metadata = new URL(MCP_METADATA_PATH, request.url).href;
    return reply(401, "unauthorized", {
      "WWW-Authenticate": `Bearer resource_metadata="${metadata}"`,
    });
  }
  if (request.method !== "POST")
    return reply(405, "method not allowed", { Allow: "POST, OPTIONS" });

  const server = createServer();
  const transport = new WebStandardStreamableHTTPServerTransport({ enableJsonResponse: true });
  await server.connect(transport as Parameters<McpServer["connect"]>[0]);
  try {
    const response = await transport.handleRequest(request);
    const headers = new Headers(response.headers);
    for (const [name, value] of Object.entries(CORS)) headers.set(name, value);
    return new Response(await response.text(), { status: response.status, headers });
  } finally {
    await server.close();
  }
}
