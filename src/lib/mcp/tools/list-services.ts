import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { ENGAGEMENTS } from "@/lib/site-content";
import { PRICING_NOTE } from "./pricing-note";

export const registerListServices = (server: McpServer) =>
  server.registerTool(
    "list_services",
    {
      title: "List services",
      description:
        "List every service Rory Ulloa offers and what's included. Prices are not published: each project is quoted after an inquiry.",
      inputSchema: {},
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    },
    () => {
      const result = { tiers: ENGAGEMENTS, pricing: PRICING_NOTE };
      return {
        content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
        structuredContent: result,
      };
    },
  );
