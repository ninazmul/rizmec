import {
  COMPANY_IDENTITY,
  FOUNDER_INFO,
  CORE_CAPABILITIES,
  VERIFIED_CASE_STUDIES,
} from "@/constants/verifiedData";

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://rizmec.com";

/**
 * Shared, isomorphic tool definitions used by:
 *  - WebMCP (`navigator.modelContext.registerTool`) in the browser
 *  - The MCP endpoint at `/api/mcp`
 *
 * Keep this module free of server-only imports so it can be bundled for both
 * the client and the server.
 */
export interface AgentToolDefinition {
  name: string;
  description: string;
  inputSchema: {
    type: "object";
    properties: Record<string, unknown>;
    required?: string[];
  };
}

export interface AgentToolContent {
  type: "text";
  text: string;
}

export interface AgentToolResult {
  content: AgentToolContent[];
  isError?: boolean;
}

const COMPANY_SUMMARY = `${COMPANY_IDENTITY.name} — ${COMPANY_IDENTITY.headline} ${COMPANY_IDENTITY.heroDescription}`;

export const AGENT_TOOLS: AgentToolDefinition[] = [
  {
    name: "get_company_profile",
    description:
      "Return a factual profile of RIZMEC: what the company does, where it is based, its founder, and its contact channels.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "list_services",
    description:
      "List the engineering services RIZMEC offers, with a short description of each capability.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "get_case_studies",
    description:
      "Return RIZMEC's verified project case studies, including the client, industry, and outcome metrics.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "get_contact_details",
    description:
      "Return how to get in touch with RIZMEC to start a project, including the contact email and the project inquiry page.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
];

function text(value: unknown): AgentToolResult {
  const body =
    typeof value === "string" ? value : JSON.stringify(value, null, 2);
  return { content: [{ type: "text", text: body }] };
}

/**
 * Execute a tool by name and return an MCP-style content result.
 * Unknown tool names return an error result rather than throwing.
 */
export function runAgentTool(
  name: string,
  _args: Record<string, unknown> = {},
): AgentToolResult {
  switch (name) {
    case "get_company_profile":
      return text({
        name: COMPANY_IDENTITY.name,
        legalName: COMPANY_IDENTITY.legalName,
        description: COMPANY_SUMMARY,
        tagline: COMPANY_IDENTITY.tagline,
        positioning: COMPANY_IDENTITY.positioning,
        model: COMPANY_IDENTITY.model,
        location: COMPANY_IDENTITY.location,
        headquarters: COMPANY_IDENTITY.headquarters,
        founder: {
          name: FOUNDER_INFO.name,
          title: FOUNDER_INFO.title,
          url: `${baseUrl}/p/${FOUNDER_INFO.slug}`,
        },
        email: COMPANY_IDENTITY.contactEmail,
        website: baseUrl,
        social: COMPANY_IDENTITY.socialLinks,
      });

    case "list_services":
      return text(
        CORE_CAPABILITIES.map((service) => ({
          title: service.title,
          url: `${baseUrl}/services/${service.slug}`,
          description: service.shortDescription,
        })),
      );

    case "get_case_studies":
      return text(
        VERIFIED_CASE_STUDIES.map((study) => ({
          title: study.title,
          client: study.clientName,
          industry: study.industry,
          summary: study.summary,
          results: study.results,
          metrics: study.metrics,
          url: `${baseUrl}/work/${study.slug}`,
        })),
      );

    case "get_contact_details":
      return text({
        email: COMPANY_IDENTITY.contactEmail,
        inquiryPage: `${baseUrl}/contact`,
        location: COMPANY_IDENTITY.headquarters,
        note:
          "Share the project goal, any constraints, and existing systems, and the RIZMEC founder will reply to scope a practical next step.",
      });

    default:
      return {
        content: [{ type: "text", text: `Unknown tool: ${name}` }],
        isError: true,
      };
  }
}
