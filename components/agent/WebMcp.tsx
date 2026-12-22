"use client";

import { useEffect } from "react";
import { AGENT_TOOLS, runAgentTool } from "@/lib/agent/tools";

/**
 * Registers RIZMEC's tools with the in-browser agent runtime via WebMCP
 * (`navigator.modelContext.registerTool`). Browsers without WebMCP support
 * simply ignore this — the same tools are also exposed over MCP at `/api/mcp`.
 */
export default function WebMcp() {
  useEffect(() => {
    const modelContext = (
      navigator as Navigator & {
        modelContext?: {
          registerTool?: (tool: {
            name: string;
            description: string;
            inputSchema: unknown;
            execute: (args: Record<string, unknown>) => unknown;
          }) => void;
        };
      }
    ).modelContext;

    if (!modelContext || typeof modelContext.registerTool !== "function") {
      return;
    }

    for (const tool of AGENT_TOOLS) {
      try {
        modelContext.registerTool({
          name: tool.name,
          description: tool.description,
          inputSchema: tool.inputSchema,
          execute: (args: Record<string, unknown>) =>
            runAgentTool(tool.name, args ?? {}),
        });
      } catch {
        // Ignore registration failures so a partial WebMCP implementation
        // never breaks the page.
      }
    }
  }, []);

  return null;
}
