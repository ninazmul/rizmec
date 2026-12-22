// ==============================================================================
// RIZMEC // Dashboard Assistant — Tool Registry
// Declares every capability the dashboard-wide AI assistant can invoke, and
// routes each call to the real, permission-guarded server action / model layer.
// ==============================================================================

import type { CmsModule } from "@/constants/permissions";
import type { GeminiToolDeclaration } from "@/lib/ai/gemini";
import { requirePermission } from "@/lib/auth/rbac";
import { connectToDatabase } from "@/lib/database";

import Lead from "@/lib/database/models/lead.model";
import Client from "@/lib/database/models/client.model";
import Project from "@/lib/database/models/project.model";
import Service from "@/lib/database/models/service.model";
import Product from "@/lib/database/models/product.model";
import TeamMember from "@/lib/database/models/teamMember.model";
import Testimonial from "@/lib/database/models/testimonial.model";
import Quotation from "@/lib/database/models/quotation.model";
import Invoice from "@/lib/database/models/invoice.model";
import MailCampaign from "@/lib/database/models/mailCampaign.model";
import ContactMessage from "@/lib/database/models/contactMessage.model";

import {
  createLead,
  updateLead,
  deleteLead,
} from "@/lib/actions/lead.actions";
import {
  createClient,
  updateClient,
  deleteClient,
} from "@/lib/actions/client.actions";
import {
  createProject,
  updateProject,
  deleteProject,
} from "@/lib/actions/project.actions";
import {
  createService,
  updateService,
  deleteService,
} from "@/lib/actions/service.actions";
import {
  createProduct,
  updateProduct,
  deleteProduct,
} from "@/lib/actions/product.actions";
import {
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
} from "@/lib/actions/team.actions";
import {
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
} from "@/lib/actions/testimonial.actions";
import {
  createQuotation,
  updateQuotation,
  deleteQuotation,
  convertQuotationToInvoice,
  sendQuotationEmail,
} from "@/lib/actions/quotation.actions";
import {
  createInvoice,
  updateInvoice,
  deleteInvoice,
  markInvoicePaid,
} from "@/lib/actions/invoice.actions";
import {
  createMailCampaign,
  updateMailCampaign,
  deleteMailCampaign,
  sendMailCampaign,
} from "@/lib/actions/mailing.actions";
import {
  updateContactMessageStatus,
  deleteContactMessage,
} from "@/lib/actions/contact.actions";
import { getAdminNotifications } from "@/lib/actions/notification.actions";
import {
  getCompanySettings,
  updateCompanySettings,
} from "@/lib/actions/setting.actions";
import {
  generateDailyBriefing,
  findProspects,
  importProspectsToCrm,
  draftOutreachForLeads,
  approveAndSendOutreach,
} from "@/lib/actions/ai.actions";

/* eslint-disable @typescript-eslint/no-explicit-any */
type AnyRecord = Record<string, any>;

export interface ToolRunResult {
  result: unknown;
  summary: string;
  /** When set, the chat client navigates to this dashboard path. */
  navigateTo?: string;
}

interface RegisteredTool {
  declaration: GeminiToolDeclaration;
  run: (args: AnyRecord) => Promise<ToolRunResult>;
}

interface EntityConfig {
  key: string;
  label: string;
  module: CmsModule;
  path: string;
  model: any;
  searchFields: string[];
  listFields: string[];
  fieldsHint: string;
  requiredCreate?: string[];
  create?: (data: any) => Promise<any>;
  update?: (id: string, data: any) => Promise<any>;
  remove?: (id: string) => Promise<any>;
}

/* ------------------------------- Sanitization ------------------------------ */

const RESERVED_KEYS = new Set(["_id", "__v", "id", "createdAt", "updatedAt"]);

/** Strips reserved / dangerous keys from model-supplied record data. */
function sanitize(input: any): AnyRecord {
  if (!input || typeof input !== "object" || Array.isArray(input)) return {};
  const out: AnyRecord = {};
  for (const [key, value] of Object.entries(input)) {
    if (RESERVED_KEYS.has(key)) continue;
    if (key.startsWith("$") || key.includes(".")) continue;
    if (typeof value === "function" || typeof value === "symbol") continue;
    out[key] = value;
  }
  return out;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/* --------------------------------- Entities -------------------------------- */

const ENTITIES: EntityConfig[] = [
  {
    key: "lead",
    label: "lead",
    module: "leads",
    path: "/dashboard/leads",
    model: Lead,
    searchFields: ["name", "company", "email", "tags"],
    listFields: [
      "name",
      "company",
      "email",
      "phone",
      "country",
      "source",
      "serviceInterest",
      "budget",
      "status",
      "priority",
      "notes",
      "tags",
    ],
    fieldsHint:
      "name, company, email, phone, country, source, serviceInterest, budget, status (new|contacted|qualified|proposal|negotiation|won|lost), priority (low|medium|high), notes, tags (string[]).",
    requiredCreate: ["name", "email"],
    create: createLead,
    update: updateLead,
    remove: deleteLead,
  },
  {
    key: "client",
    label: "client",
    module: "clients",
    path: "/dashboard/clients",
    model: Client,
    searchFields: ["company", "contactPerson", "email"],
    listFields: [
      "company",
      "contactPerson",
      "email",
      "phone",
      "country",
      "website",
      "status",
      "notes",
    ],
    fieldsHint:
      "company, contactPerson, email, phone, country, website, notes, status (lead|active|inactive).",
    requiredCreate: ["company", "contactPerson", "email"],
    create: createClient,
    update: updateClient,
    remove: deleteClient,
  },
  {
    key: "project",
    label: "project",
    module: "projects",
    path: "/dashboard/projects",
    model: Project,
    searchFields: ["title", "slug", "clientName", "industry"],
    listFields: [
      "title",
      "slug",
      "clientName",
      "industry",
      "status",
      "published",
      "featured",
      "order",
      "summary",
    ],
    fieldsHint:
      "title, slug (lowercase, unique), clientName, industry, summary, challenge, solution, results, services (string[]), technologies (string[]), status (planning|in_progress|review|completed|on_hold), featured (bool), published (bool), order (number).",
    requiredCreate: ["title", "slug", "clientName", "summary"],
    create: createProject,
    update: updateProject,
    remove: deleteProject,
  },
  {
    key: "service",
    label: "service",
    module: "services",
    path: "/dashboard/services",
    model: Service,
    searchFields: ["title", "slug", "tagline"],
    listFields: [
      "title",
      "slug",
      "tagline",
      "shortDescription",
      "iconName",
      "published",
      "featured",
      "order",
    ],
    fieldsHint:
      "title, slug (lowercase, unique), tagline, shortDescription, fullDescription, iconName (a Lucide icon name), features ([{title, description}]), deliverables (string[]), technologies (string[]), published (bool), featured (bool), order (number).",
    requiredCreate: ["title", "slug", "shortDescription"],
    create: createService,
    update: updateService,
    remove: deleteService,
  },
  {
    key: "product",
    label: "product",
    module: "products",
    path: "/dashboard/products",
    model: Product,
    searchFields: ["title", "slug", "category"],
    listFields: [
      "title",
      "slug",
      "category",
      "summary",
      "status",
      "published",
      "featured",
      "order",
      "url",
    ],
    fieldsHint:
      "title, slug (lowercase, unique), tagline, category, summary, description, features (string[]), techStack (string[]), image (url), url, published (bool), featured (bool), status, order (number).",
    requiredCreate: ["title", "slug", "summary"],
    create: createProduct,
    update: updateProduct,
    remove: deleteProduct,
  },
  {
    key: "team_member",
    label: "team member",
    module: "team",
    path: "/dashboard/team",
    model: TeamMember,
    searchFields: ["name", "email", "slug", "title"],
    listFields: [
      "name",
      "slug",
      "title",
      "role",
      "email",
      "location",
      "published",
      "featured",
      "order",
    ],
    fieldsHint:
      "name, slug (lowercase, unique), title, role (leadership|engineering|ai_systems|architecture|product|intern|design|operations|marketing|sales|other), tagline, bio, email, location, technologies (string[]), published (bool), featured (bool), order (number).",
    requiredCreate: ["name", "slug", "title"],
    create: createTeamMember,
    update: updateTeamMember,
    remove: deleteTeamMember,
  },
  {
    key: "testimonial",
    label: "testimonial",
    module: "testimonials",
    path: "/dashboard/testimonials",
    model: Testimonial,
    searchFields: ["clientName", "company", "content"],
    listFields: [
      "clientName",
      "company",
      "position",
      "content",
      "rating",
      "published",
      "featured",
      "order",
    ],
    fieldsHint:
      "clientName, company, position, content, rating (1-5), serviceName, published (bool), featured (bool), order (number).",
    requiredCreate: ["clientName", "company", "content"],
    create: createTestimonial,
    update: updateTestimonial,
    remove: deleteTestimonial,
  },
  {
    key: "quotation",
    label: "quotation",
    module: "quotations",
    path: "/dashboard/quotations",
    model: Quotation,
    searchFields: [
      "quoteNumber",
      "clientName",
      "clientCompany",
      "clientEmail",
      "projectName",
    ],
    listFields: [
      "quoteNumber",
      "clientName",
      "clientCompany",
      "clientEmail",
      "projectName",
      "totalAmount",
      "currency",
      "status",
      "validUntil",
    ],
    fieldsHint:
      "clientName, clientCompany, clientEmail, projectName, description, lineItems ([{item, quantity, unitPrice, discount}]), taxRate (number), currency, paymentTerms, validUntil (ISO date). Totals are calculated automatically.",
    requiredCreate: [
      "clientName",
      "clientCompany",
      "clientEmail",
      "projectName",
      "lineItems",
      "validUntil",
    ],
    create: createQuotation,
    update: updateQuotation,
    remove: deleteQuotation,
  },
  {
    key: "invoice",
    label: "invoice",
    module: "invoices",
    path: "/dashboard/invoices",
    model: Invoice,
    searchFields: [
      "invoiceNumber",
      "clientName",
      "clientEmail",
      "projectName",
    ],
    listFields: [
      "invoiceNumber",
      "clientName",
      "clientEmail",
      "projectName",
      "totalAmount",
      "amountPaid",
      "amountDue",
      "currency",
      "status",
      "dueDate",
    ],
    fieldsHint:
      "clientName, clientEmail, clientCompany, projectName, dueDate (ISO date), currency, lineItems ([{item, quantity, unitPrice}]), taxAmount (number), discountAmount (number), notes. Totals are calculated automatically.",
    requiredCreate: [
      "clientName",
      "clientEmail",
      "projectName",
      "dueDate",
      "lineItems",
    ],
    create: createInvoice,
    update: updateInvoice,
    remove: deleteInvoice,
  },
  {
    key: "mail_campaign",
    label: "mail campaign",
    module: "mailing",
    path: "/dashboard/mailing",
    model: MailCampaign,
    searchFields: ["name", "subject"],
    listFields: [
      "name",
      "subject",
      "status",
      "targetStatus",
      "recipientCount",
      "sentCount",
      "failedCount",
    ],
    fieldsHint:
      "name, subject, previewText, contentHtml (HTML body), targetStatus (string[] of lead statuses to send to, e.g. ['qualified','proposal']).",
    requiredCreate: ["name", "subject", "contentHtml", "targetStatus"],
    create: createMailCampaign,
    update: updateMailCampaign,
    remove: deleteMailCampaign,
  },
  {
    key: "contact_message",
    label: "contact message",
    module: "dashboard",
    path: "/dashboard/contact-messages",
    model: ContactMessage,
    searchFields: ["email", "name", "subject"],
    listFields: [],
    fieldsHint:
      "Inbound contact form submissions. Only 'status' (new|read|replied|archived) can be updated.",
    update: (id: string, data: any) =>
      updateContactMessageStatus(id, String(data.status || "read")),
    remove: deleteContactMessage,
  },
];

/* --------------------------------- Registry -------------------------------- */

const registry: Record<string, RegisteredTool> = {};

function register(tool: RegisteredTool) {
  registry[tool.declaration.name] = tool;
}

/** Teases a compact error message out of an action result. */
function resultError(res: any): string | null {
  if (res && typeof res === "object" && res.success === false) {
    return res.error || "The operation failed.";
  }
  return null;
}

function buildEntityTools(cfg: EntityConfig) {
  // list
  register({
    declaration: {
      name: `list_${cfg.key}s`,
      description: `Search / list ${cfg.label} records. Returns the most recent matches.`,
      parameters: {
        type: "OBJECT",
        properties: {
          search: {
            type: "STRING",
            description: "Optional keyword to match against the record's name/email/title.",
          },
          limit: {
            type: "NUMBER",
            description: "Max records to return (default 10, max 50).",
          },
        },
      },
    },
    async run(args) {
      await requirePermission(cfg.module, "read");
      await connectToDatabase();
      const limit = Math.min(Math.max(Number(args?.limit) || 10, 1), 50);
      const query: AnyRecord = {};
      if (args?.search) {
        const rx = new RegExp(escapeRegExp(String(args.search)), "i");
        query.$or = cfg.searchFields.map((f) => ({ [f]: rx }));
      }
      let q = cfg.model.find(query).sort({ createdAt: -1 }).limit(limit);
      if (cfg.listFields.length) q = q.select(cfg.listFields.join(" "));
      const records = await q.lean();
      const data = JSON.parse(JSON.stringify(records));
      return {
        result: { count: data.length, records: data },
        summary: `Found ${data.length} ${cfg.label}(s).`,
      };
    },
  });

  // create
  if (cfg.create) {
    register({
      declaration: {
        name: `create_${cfg.key}`,
        description: `Create a new ${cfg.label}. Fields: ${cfg.fieldsHint}${
          cfg.requiredCreate ? ` Required: ${cfg.requiredCreate.join(", ")}.` : ""
        }`,
        parameters: {
          type: "OBJECT",
          properties: {
            data: {
              type: "OBJECT",
              description: `${cfg.label} field values. ${cfg.fieldsHint}`,
            },
          },
          required: ["data"],
        },
      },
      async run(args) {
        await requirePermission(cfg.module, "create");
        const res = await cfg.create!(sanitize(args?.data));
        const err = resultError(res);
        if (err) throw new Error(err);
        return {
          result: res?.data ?? res,
          summary: `Created ${cfg.label}.`,
        };
      },
    });
  }

  // update
  if (cfg.update) {
    register({
      declaration: {
        name: `update_${cfg.key}`,
        description: `Update an existing ${cfg.label} by id. Only include the fields you want to change. Fields: ${cfg.fieldsHint}`,
        parameters: {
          type: "OBJECT",
          properties: {
            id: { type: "STRING", description: `The ${cfg.label} _id (from a list call).` },
            data: {
              type: "OBJECT",
              description: `Fields to change. ${cfg.fieldsHint}`,
            },
          },
          required: ["id", "data"],
        },
      },
      async run(args) {
        await requirePermission(cfg.module, "update");
        const res = await cfg.update!(String(args?.id), sanitize(args?.data));
        const err = resultError(res);
        if (err) throw new Error(err);
        return {
          result: res?.data ?? res,
          summary: `Updated ${cfg.label} ${args?.id}.`,
        };
      },
    });
  }

  // delete
  if (cfg.remove) {
    register({
      declaration: {
        name: `delete_${cfg.key}`,
        description: `Permanently delete a ${cfg.label} by id. This cannot be undone.`,
        parameters: {
          type: "OBJECT",
          properties: {
            id: { type: "STRING", description: `The ${cfg.label} _id to delete.` },
          },
          required: ["id"],
        },
      },
      async run(args) {
        await requirePermission(cfg.module, "delete");
        const res = await cfg.remove!(String(args?.id));
        const err = resultError(res);
        if (err) throw new Error(err);
        return { result: res, summary: `Deleted ${cfg.label} ${args?.id}.` };
      },
    });
  }
}

ENTITIES.forEach(buildEntityTools);

/* ------------------------------ Workflow tools ----------------------------- */

register({
  declaration: {
    name: "convert_quotation_to_invoice",
    description: "Convert an accepted quotation into an invoice.",
    parameters: {
      type: "OBJECT",
      properties: {
        quotationId: { type: "STRING", description: "The quotation _id to convert." },
      },
      required: ["quotationId"],
    },
  },
  async run(args) {
    const res = await convertQuotationToInvoice(String(args.quotationId));
    const err = resultError(res);
    if (err) throw new Error(err);
    return { result: res, summary: "Converted quotation to invoice.", navigateTo: "/dashboard/invoices" };
  },
});

register({
  declaration: {
    name: "send_quotation_email",
    description: "Email a quotation to the client with its secure signing link.",
    parameters: {
      type: "OBJECT",
      properties: {
        quotationId: { type: "STRING", description: "The quotation _id to email." },
      },
      required: ["quotationId"],
    },
  },
  async run(args) {
    const res = await sendQuotationEmail(String(args.quotationId));
    const err = resultError(res);
    if (err) throw new Error(err);
    return { result: res, summary: "Quotation emailed to the client." };
  },
});

register({
  declaration: {
    name: "mark_invoice_paid",
    description: "Mark an invoice as fully paid.",
    parameters: {
      type: "OBJECT",
      properties: {
        invoiceId: { type: "STRING", description: "The invoice _id to mark paid." },
      },
      required: ["invoiceId"],
    },
  },
  async run(args) {
    const res = await markInvoicePaid(String(args.invoiceId));
    const err = resultError(res);
    if (err) throw new Error(err);
    return { result: res, summary: "Invoice marked as paid.", navigateTo: "/dashboard/invoices" };
  },
});

register({
  declaration: {
    name: "send_mail_campaign",
    description: "Dispatch an existing mail campaign to its target lead statuses.",
    parameters: {
      type: "OBJECT",
      properties: {
        campaignId: { type: "STRING", description: "The mail campaign _id to send." },
      },
      required: ["campaignId"],
    },
  },
  async run(args) {
    const res = await sendMailCampaign(String(args.campaignId));
    const err = resultError(res);
    if (err) throw new Error(err);
    return { result: res, summary: "Mail campaign dispatched.", navigateTo: "/dashboard/mailing" };
  },
});

register({
  declaration: {
    name: "generate_daily_briefing",
    description:
      "Generate today's executive briefing from live pipeline data: priorities, risks, opportunities and a focus metric.",
    parameters: { type: "OBJECT", properties: {} },
  },
  async run() {
    const res = await generateDailyBriefing();
    const err = resultError(res);
    if (err) throw new Error(err);
    return { result: res, summary: "Generated the daily briefing." };
  },
});

register({
  declaration: {
    name: "find_prospects",
    description:
      "Research real target companies (B2B prospects) on the web matching an ideal-client profile. Returns a list you can present; use import_prospects to add chosen ones to the CRM.",
    parameters: {
      type: "OBJECT",
      properties: {
        industry: { type: "STRING", description: "Target industry / niche." },
        region: { type: "STRING", description: "Country or region, e.g. 'United Arab Emirates'." },
        service: { type: "STRING", description: "The service we'd sell them." },
        companySize: { type: "STRING", description: "e.g. 'SMB', 'mid-market', 'enterprise'." },
        keywords: { type: "STRING", description: "Extra buying signals / keywords." },
        count: { type: "NUMBER", description: "How many prospects (3-15, default 8)." },
      },
      required: ["industry", "region", "service"],
    },
  },
  async run(args) {
    const res = await findProspects({
      industry: String(args.industry),
      region: String(args.region),
      service: String(args.service),
      companySize: args.companySize ? String(args.companySize) : undefined,
      keywords: args.keywords ? String(args.keywords) : undefined,
      count: Number(args.count) || 8,
    } as any);
    const err = resultError(res);
    if (err) throw new Error(err);
    return { result: res, summary: "Researched target prospects." };
  },
});

register({
  declaration: {
    name: "import_prospects",
    description:
      "Add researched prospects into the CRM as leads. Pass the prospect objects returned by find_prospects (company, website, country, industry, contactName, contactEmail, whyFit, score).",
    parameters: {
      type: "OBJECT",
      properties: {
        prospects: {
          type: "ARRAY",
          description: "Prospect objects to import.",
          items: {
            type: "OBJECT",
            description: "company, website, country, industry, size, contactName, contactRole, contactEmail, whyFit, signals, score, sourceUrl",
          },
        },
      },
      required: ["prospects"],
    },
  },
  async run(args) {
    const prospects = Array.isArray(args?.prospects) ? args.prospects : [];
    const res = await importProspectsToCrm(prospects as any);
    const err = resultError(res);
    if (err) throw new Error(err);
    return { result: res, summary: `Imported ${prospects.length} prospect(s) into the CRM.`, navigateTo: "/dashboard/leads" };
  },
});

register({
  declaration: {
    name: "draft_outreach",
    description:
      "Write personalised cold outreach emails for one or more existing leads. Drafts are queued for review.",
    parameters: {
      type: "OBJECT",
      properties: {
        leadIds: {
          type: "ARRAY",
          items: { type: "STRING" },
          description: "Lead _ids to draft emails for.",
        },
        tone: { type: "STRING", description: "Tone, e.g. 'consultative', 'warm', 'direct'." },
        goal: { type: "STRING", description: "The goal of the email, e.g. 'Book a 20-minute call'." },
      },
      required: ["leadIds"],
    },
  },
  async run(args) {
    const leadIds = Array.isArray(args?.leadIds) ? args.leadIds.map(String) : [];
    const res = await draftOutreachForLeads(leadIds, {
      tone: args?.tone ? String(args.tone) : undefined,
      goal: args?.goal ? String(args.goal) : undefined,
    } as any);
    const err = resultError(res);
    if (err) throw new Error(err);
    return { result: res, summary: `Drafted outreach for ${leadIds.length} lead(s).` };
  },
});

register({
  declaration: {
    name: "send_outreach",
    description:
      "Send previously drafted outreach emails. Pass the draft ids returned when the drafts were created.",
    parameters: {
      type: "OBJECT",
      properties: {
        draftIds: {
          type: "ARRAY",
          items: { type: "STRING" },
          description: "Outreach draft _ids to send.",
        },
      },
      required: ["draftIds"],
    },
  },
  async run(args) {
    const ids = Array.isArray(args?.draftIds) ? args.draftIds.map(String) : [];
    const res = await approveAndSendOutreach(ids);
    const err = resultError(res);
    if (err) throw new Error(err);
    return { result: res, summary: `Sent ${ids.length} outreach email(s).` };
  },
});

register({
  declaration: {
    name: "list_notifications",
    description: "List recent admin notifications.",
    parameters: {
      type: "OBJECT",
      properties: {
        limit: { type: "NUMBER", description: "Max notifications to return (default 10)." },
      },
    },
  },
  async run(args) {
    const res = await getAdminNotifications(Math.min(Number(args?.limit) || 10, 30));
    const err = resultError(res);
    if (err) throw new Error(err);
    return { result: res, summary: "Listed recent notifications." };
  },
});

register({
  declaration: {
    name: "get_company_settings",
    description: "Read the company settings (name, tagline, contact details, payment instructions).",
    parameters: { type: "OBJECT", properties: {} },
  },
  async run() {
    const res = await getCompanySettings();
    return { result: res, summary: "Read company settings." };
  },
});

register({
  declaration: {
    name: "update_company_settings",
    description:
      "Update company settings. Fields: companyName, tagline, positioning, philosophy, contactEmail, contactPhone, address, paymentInstructions.",
    parameters: {
      type: "OBJECT",
      properties: {
        data: { type: "OBJECT", description: "Settings fields to change." },
      },
      required: ["data"],
    },
  },
  async run(args) {
    const res = await updateCompanySettings(sanitize(args?.data));
    const err = resultError(res);
    if (err) throw new Error(err);
    return { result: res, summary: "Updated company settings.", navigateTo: "/dashboard/settings" };
  },
});

register({
  declaration: {
    name: "navigate",
    description:
      "Open a dashboard page for the user. Use when the user asks to go to / show a section. Paths: /dashboard, /dashboard/leads, /dashboard/clients, /dashboard/projects, /dashboard/quotations, /dashboard/invoices, /dashboard/services, /dashboard/products, /dashboard/team, /dashboard/testimonials, /dashboard/mailing, /dashboard/contact-messages, /dashboard/settings, /dashboard/users, /dashboard/ai.",
    parameters: {
      type: "OBJECT",
      properties: {
        path: { type: "STRING", description: "The dashboard path to open." },
      },
      required: ["path"],
    },
  },
  async run(args) {
    const path = String(args?.path || "/dashboard");
    return { result: { navigated: true, path }, summary: `Opened ${path}.`, navigateTo: path };
  },
});

/* --------------------------------- Exports --------------------------------- */

export function getAssistantToolDeclarations(): GeminiToolDeclaration[] {
  return Object.values(registry).map((t) => t.declaration);
}

export function hasAssistantTool(name: string): boolean {
  return Boolean(registry[name]);
}

export async function runAssistantTool(
  name: string,
  args: AnyRecord,
): Promise<ToolRunResult> {
  const tool = registry[name];
  if (!tool) {
    return {
      result: { error: `Unknown tool "${name}".` },
      summary: `Unknown tool "${name}".`,
    };
  }
  return tool.run(args || {});
}
