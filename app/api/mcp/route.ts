import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { AGENT_TOOLS, runAgentTool } from "@/lib/agent/tools";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Minimal MCP (Model Context Protocol) endpoint over Streamable HTTP.
 * Advertised by /.well-known/mcp/server-card.json.
 *
 * Supports the JSON-RPC methods an agent needs to discover and call tools:
 * initialize, tools/list, tools/call and ping.
 */
const PROTOCOL_VERSION = "2025-06-18";
const SERVER_INFO = { name: "rizmec", version: "1.0.0" } as const;

interface JsonRpcRequest {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
}

interface JsonRpcResponse {
  jsonrpc: "2.0";
  id: string | number | null;
  result?: unknown;
  error?: { code: number; message: string };
}

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, Mcp-Session-Id",
} as const;

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: CORS_HEADERS });
}

async function handleMessage(msg: JsonRpcRequest): Promise<JsonRpcResponse | null> {
  const id = msg?.id ?? null;
  const method = msg?.method;

  // Notifications (e.g. notifications/initialized) expect no response.
  if (method?.startsWith("notifications/")) return null;

  switch (method) {
    case "initialize":
      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: PROTOCOL_VERSION,
          capabilities: { tools: { listChanged: false } },
          serverInfo: SERVER_INFO,
          instructions:
            "RIZMEC is a founder-led software engineering company. Use the tools to answer questions about its services, work, and how to get in touch.",
        },
      };

    case "ping":
      return { jsonrpc: "2.0", id, result: {} };

    case "tools/list":
      return { jsonrpc: "2.0", id, result: { tools: AGENT_TOOLS } };

    case "tools/call": {
      const name = String(msg.params?.name ?? "");
      const args = (msg.params?.arguments ?? {}) as Record<string, unknown>;
      return { jsonrpc: "2.0", id, result: runAgentTool(name, args) };
    }

    default:
      return {
        jsonrpc: "2.0",
        id,
        error: { code: -32601, message: `Method not found: ${method}` },
      };
  }
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  return json({
    name: SERVER_INFO.name,
    version: SERVER_INFO.version,
    protocolVersion: PROTOCOL_VERSION,
    tools: AGENT_TOOLS.map((tool) => tool.name),
    serverCard: "/.well-known/mcp/server-card.json",
  });
}

export async function POST(request: NextRequest) {
  let payload: JsonRpcRequest | JsonRpcRequest[];
  try {
    payload = await request.json();
  } catch {
    return json(
      { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } },
      400,
    );
  }

  if (Array.isArray(payload)) {
    const results = await Promise.all(payload.map(handleMessage));
    const responses = results.filter((item): item is JsonRpcResponse => item !== null);
    if (responses.length === 0) {
      return new NextResponse(null, { status: 202, headers: CORS_HEADERS });
    }
    return json(responses);
  }

  const response = await handleMessage(payload);
  if (response === null) {
    return new NextResponse(null, { status: 202, headers: CORS_HEADERS });
  }
  return json(response);
}
