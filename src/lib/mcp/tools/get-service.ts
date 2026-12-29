import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { ENGAGEMENTS } from "@/lib/site-content";
import { PRICING_NOTE } from "./pricing-note";

export const registerGetService = (server: McpServer) =>
  server.registerTool(
    "get_service",
    {
      title: "Get service details",
      description:
        "Get the full details of one service tier by name (e.g. 'Brand Sprint', 'Website / UI-UX', 'Design + Build', 'Retainer').",
      inputSchema: {
        name: z.string().trim().min(1).describe("Service tier name or a fragment of it."),
      },
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    },
    ({ name }) => {
      const needle = name.toLowerCase().replace(/[^a-z0-9]+/g, "");
      const tier = ENGAGEMENTS.find((t) =>
        t.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "")
          .includes(needle),
      );
      if (!tier) {
        throw new Error(
          `No service named "${name}". Available: ${ENGAGEMENTS.map((t) => t.name).join(", ")}.`,
        );
      }
      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify({ ...tier, pricing: PRICING_NOTE }, null, 2),
          },
        ],
        structuredContent: { tier, pricing: PRICING_NOTE },
      };
    },
  );
