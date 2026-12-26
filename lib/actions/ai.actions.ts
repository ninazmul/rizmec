"use server";

import { connectToDatabase } from "@/lib/database";
import Lead from "@/lib/database/models/lead.model";
import Invoice from "@/lib/database/models/invoice.model";
import Quotation from "@/lib/database/models/quotation.model";
import Service from "@/lib/database/models/service.model";
import CompanySetting from "@/lib/database/models/companySetting.model";
import Notification from "@/lib/database/models/notification.model";
import AiOutreach from "@/lib/database/models/aiOutreach.model";
import AiChatMessage from "@/lib/database/models/aiChatMessage.model";
import { requirePermission } from "@/lib/auth/rbac";
import { revalidatePath } from "next/cache";
import { getRecipientName } from "@/lib/utils";
import nodemailer from "nodemailer";
import {
  geminiGenerate,
  isGeminiConfigured,
  getGeminiModel,
  extractJson,
  stripFences,
  AI_DISABLED_MESSAGE,
} from "@/lib/ai/gemini";
import type {
  AiStatus,
  DailyBriefing,
  BriefingResult,
  Prospect,
  ProspectSearchCriteria,
  ProspectSearchResult,
  ImportProspectsResult,
  AdvisorMessage,
  AdvisorReply,
  OutreachDraft,
  DraftOutreachResult,
  DraftOutreachOptions,
  SendOutreachResult,
} from "@/lib/ai/types";

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */
function toPlain<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

function daysAgo(date: Date | string | undefined | null): number {
  if (!date) return 0;
  const d = new Date(date).getTime();
  if (Number.isNaN(d)) return 0;
  return Math.floor((Date.now() - d) / (1000 * 60 * 60 * 24));
}

function appBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXT_PUBLIC_SERVER_URL ||
    "https://rizmec.com"
  );
}

/** Derives a best-effort contact email from a company website domain. */
function deriveEmailFromWebsite(website?: string): string {
  if (!website) return "";
  try {
    const url = website.startsWith("http") ? website : `https://${website}`;
    const host = new URL(url).hostname.replace(/^www\./, "");
    if (!host.includes(".")) return "";
    return `hello@${host}`;
  } catch {
    return "";
  }
}

async function buildCompanyContext() {
  const [company, services] = await Promise.all([
    CompanySetting.findOne().lean(),
    Service.find({ published: true })
      .select("title tagline shortDescription")
      .limit(20)
      .lean(),
  ]);

  return {
    companyName: company?.companyName || "RIZMEC",
    tagline: company?.tagline || "Software for the work behind your business.",
    positioning:
      company?.positioning ||
      "Engineering digital infrastructure that helps businesses operate, automate, and scale.",
    contactEmail: company?.contactEmail || "hello@rizmec.com",
    address: company?.address || "Dhaka, Bangladesh",
    globalLocations: company?.globalLocations || [],
    defaultCurrency: company?.defaultCurrency || "USD",
    website: company?.seo?.canonicalUrl || appBaseUrl(),
    services: (services || []).map((s: any) => ({
      title: s.title,
      tagline: s.tagline,
      summary: s.shortDescription,
    })),
  };
}

async function buildCrmSnapshot() {
  const now = new Date();

  const [
    totalLeads,
    newLeads,
    statusAgg,
    followUpLeads,
    totalQuotations,
    acceptedQuotations,
    overdueInvoices,
    outstandingAgg,
    recentWon,
  ] = await Promise.all([
    Lead.countDocuments(),
    Lead.countDocuments({ status: "new" }),
    Lead.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Lead.find({
      status: { $in: ["new", "contacted", "qualified"] },
    })
      .sort({ priority: -1, createdAt: 1 })
      .limit(12)
      .select("name company status priority budget serviceInterest createdAt")
      .lean(),
    Quotation.countDocuments(),
    Quotation.countDocuments({ status: "accepted" }),
    Invoice.find({ status: { $ne: "paid" }, amountDue: { $gt: 0 }, dueDate: { $lt: now } })
      .sort({ dueDate: 1 })
      .limit(10)
      .select("invoiceNumber clientName clientCompany amountDue currency dueDate")
      .lean(),
    Invoice.aggregate([
      { $match: { status: { $ne: "paid" } } },
      { $group: { _id: null, due: { $sum: "$amountDue" }, invoiced: { $sum: "$totalAmount" } } },
    ]),
    Lead.find({ status: "won" })
      .sort({ updatedAt: -1 })
      .limit(5)
      .select("name company budget serviceInterest")
      .lean(),
  ]);

  const byStatus: Record<string, number> = {};
  for (const row of statusAgg as any[]) {
    if (row?._id) byStatus[row._id] = row.count;
  }

  return {
    generatedAt: now.toISOString(),
    leads: {
      total: totalLeads,
      new: newLeads,
      byStatus,
      needsFollowUp: (followUpLeads as any[]).map((l) => ({
        name: l.name,
        company: l.company || "—",
        status: l.status,
        priority: l.priority,
        budget: l.budget,
        serviceInterest: l.serviceInterest,
        ageDays: daysAgo(l.createdAt),
      })),
    },
    quotations: {
      total: totalQuotations,
      accepted: acceptedQuotations,
      acceptanceRate:
        totalQuotations > 0
          ? Math.round((acceptedQuotations / totalQuotations) * 100)
          : 0,
    },
    invoices: {
      outstandingDue: outstandingAgg?.[0]?.due || 0,
      totalInvoiced: outstandingAgg?.[0]?.invoiced || 0,
      overdueCount: overdueInvoices.length,
      overdue: (overdueInvoices as any[]).map((i) => ({
        invoiceNumber: i.invoiceNumber,
        client: i.clientCompany || i.clientName,
        amountDue: i.amountDue,
        currency: i.currency,
        daysOverdue: daysAgo(i.dueDate),
      })),
    },
    recentWins: (recentWon as any[]).map((l) => ({
      name: l.name,
      company: l.company || "—",
      budget: l.budget,
      serviceInterest: l.serviceInterest,
    })),
  };
}

/* -------------------------------------------------------------------------- */
/*                                   Status                                   */
/* -------------------------------------------------------------------------- */

export async function getAiStatus(): Promise<AiStatus> {
  return { configured: isGeminiConfigured(), model: getGeminiModel() };
}

/* -------------------------------------------------------------------------- */
/*                             Daily Briefing (PM)                            */
/* -------------------------------------------------------------------------- */

export async function generateDailyBriefing(): Promise<BriefingResult> {
  try {
    await requirePermission("ai", "read");
    await connectToDatabase();

    if (!isGeminiConfigured()) {
      return { success: false, configured: false, error: AI_DISABLED_MESSAGE };
    }

    const [company, snapshot] = await Promise.all([
      buildCompanyContext(),
      buildCrmSnapshot(),
    ]);

    const systemInstruction = `You are the AI Project Manager & Revenue Strategist for ${company.companyName}, a software engineering company. 
You act as a sharp, proactive Chief of Staff. You are data-driven, concise, and commercially aggressive. Never invent metrics — use only the provided data.
Always answer in valid JSON.`;

    const prompt = `Here is today's live CRM, pipeline and finance snapshot (all values are real):

${JSON.stringify(snapshot, null, 2)}

Company offer: ${company.positioning}
Services: ${company.services.map((s) => s.title).join(", ") || "custom software engineering"}

Produce a daily operating briefing for the founder. Return ONLY JSON with this exact shape:
{
  "headline": "one punchy line summarising today's #1 focus",
  "summary": "2-3 sentence executive summary of pipeline health and what matters today",
  "priorities": [{ "title": "short action", "detail": "why + exactly what to do", "impact": "High|Medium|Low" }],
  "risks": [{ "title": "risk", "detail": "why it matters and mitigation" }],
  "opportunities": [{ "title": "opportunity", "detail": "concrete revenue/client opportunity" }],
  "focusMetric": "the single metric to move today"
}
Give 3-5 priorities, 2-4 risks and 2-4 opportunities. Base everything on the snapshot.`;

    const res = await geminiGenerate({
      prompt,
      systemInstruction,
      json: true,
      temperature: 0.6,
      maxOutputTokens: 3000,
    });

    if (!res.ok) {
      return { success: false, error: res.error };
    }

    const briefing = extractJson<DailyBriefing>(res.text);
    if (!briefing) {
      return { success: false, error: "Could not parse the briefing response." };
    }

    return { success: true, briefing };
  } catch (error: any) {
    console.error("Error generating daily briefing:", error);
    return { success: false, error: error.message };
  }
}

/* -------------------------------------------------------------------------- */
/*                         Strategy Advisor (chat)                            */
/* -------------------------------------------------------------------------- */

export async function getAdvisorHistory(): Promise<{ success: boolean; data: AdvisorMessage[] }> {
  try {
    await requirePermission("ai", "read");
    await connectToDatabase();

    const messages = await AiChatMessage.find().sort({ createdAt: 1 }).limit(50).lean();
    return { success: true, data: toPlain(messages) as AdvisorMessage[] };
  } catch (error: any) {
    console.error("Error loading advisor history:", error);
    return { success: false, data: [] };
  }
}

export async function clearAdvisorHistory(): Promise<{ success: boolean; error?: string }> {
  try {
    await requirePermission("ai", "delete");
    await connectToDatabase();
    await AiChatMessage.deleteMany({});
    return { success: true };
  } catch (error: any) {
    console.error("Error clearing advisor history:", error);
    return { success: false, error: error.message };
  }
}

export async function askStrategyAdvisor(question: string): Promise<AdvisorReply> {
  try {
    const access = await requirePermission("ai", "read");
    await connectToDatabase();

    const clean = (question || "").trim();
    if (!clean) {
      return { success: false, error: "Please enter a question." };
    }

    if (!isGeminiConfigured()) {
      return { success: false, configured: false, error: AI_DISABLED_MESSAGE };
    }

    const [company, snapshot, priorMessages] = await Promise.all([
      buildCompanyContext(),
      buildCrmSnapshot(),
      AiChatMessage.find().sort({ createdAt: -1 }).limit(10).lean(),
    ]);

    const history = (priorMessages as any[])
      .reverse()
      .map((m) => `${m.role === "user" ? "Founder" : "Advisor"}: ${m.content}`)
      .join("\n");

    const systemInstruction = `You are the senior global client-acquisition strategist and AI Project Manager for ${company.companyName}, a founder-led software engineering studio based in Dhaka, Bangladesh serving global clients.
You advise on outbound, positioning, pricing, niche selection, outreach, partnerships and closing. Be specific, tactical and commercially sharp. Ground advice in the founder's real pipeline data. Prefer concrete next actions over theory. Keep replies focused and well-structured in markdown.`;

    const prompt = `Live business context:
- Company: ${company.companyName} — ${company.tagline}
- Offer: ${company.positioning}
- Services: ${company.services.map((s) => s.title).join(", ") || "custom software engineering"}
- Base: ${company.address}; Currency: ${company.defaultCurrency}

Live CRM / pipeline snapshot (real data):
${JSON.stringify(snapshot, null, 2)}

${history ? `Recent conversation:\n${history}\n` : ""}
Founder's question: ${clean}

Answer with sharp, actionable client-hunting / project-management guidance. Reference the real numbers where relevant.`;

    const res = await geminiGenerate({
      prompt,
      systemInstruction,
      grounding: true,
      temperature: 0.7,
      maxOutputTokens: 2500,
    });

    if (!res.ok) {
      return { success: false, error: res.error };
    }

    const answerText = stripFences(res.text);

    const [savedQuestion, savedAnswer] = await Promise.all([
      AiChatMessage.create({ role: "user", content: clean, sources: [] }),
      AiChatMessage.create({ role: "assistant", content: answerText, sources: res.sources }),
    ]);

    return {
      success: true,
      question: toPlain(savedQuestion) as AdvisorMessage,
      answer: toPlain(savedAnswer) as AdvisorMessage,
      groundingBlocked: res.groundingBlocked,
    };
  } catch (error: any) {
    console.error("Error in strategy advisor:", error);
    return { success: false, error: error.message };
  }
}

/* -------------------------------------------------------------------------- */
/*                              AI Lead Finder                                */
/* -------------------------------------------------------------------------- */

export async function findProspects(
  criteria: ProspectSearchCriteria,
): Promise<ProspectSearchResult> {
  try {
    await requirePermission("ai", "create");
    await connectToDatabase();

    if (!isGeminiConfigured()) {
      return { success: false, configured: false, error: AI_DISABLED_MESSAGE };
    }

    const company = await buildCompanyContext();
    const count = Math.min(Math.max(criteria.count || 8, 3), 15);

    const systemInstruction = `You are an elite B2B sales researcher for ${company.companyName}. You find real, currently-operating companies that match an ideal-client profile. You only report companies you can ground in search results.`;

    const prompt = `Use Google Search to find ${count} REAL, currently-operating target companies (prospects) that are a strong fit for ${company.companyName}'s services.

Ideal client profile:
- Industry / niche: ${criteria.industry}
- Region: ${criteria.region}
- Company size: ${criteria.companySize || "any (SMB to mid-market)"}
- Service we'd sell: ${criteria.service}
- Extra signals / keywords: ${criteria.keywords || "none"}
${company.services.length ? `- Our services include: ${company.services.map((s) => s.title).join(", ")}` : ""}

For EACH company, infer from public search results (company sites, LinkedIn, directories, press):
- a likely decision-maker name & role if publicly available (leave blank if unsure — DO NOT fabricate emails)
- why they are a fit for ${company.companyName}
- buying signals (funding, hiring, expansion, tech stack, outdated website, etc.)
- a fit score from 0-100

Return ONLY a JSON array (no prose) where each item is:
{
  "company": string,
  "website": string,
  "country": string,
  "industry": string,
  "size": string,
  "contactName": string,
  "contactRole": string,
  "contactEmail": string,
  "whyFit": string,
  "signals": string,
  "score": number,
  "sourceUrl": string
}
Never invent companies, people or emails — leave "contactEmail" (and any other contact field) empty unless it appears in a public source. Only include companies you are confident are real and currently operating; omit anything you cannot verify.`;

    const res = await geminiGenerate({
      prompt,
      systemInstruction,
      grounding: true,
      temperature: 0.5,
      maxOutputTokens: 4000,
    });

    if (!res.ok) {
      return { success: false, error: res.error };
    }

    const parsed = extractJson<Prospect[]>(res.text);
    const prospects = Array.isArray(parsed)
      ? parsed
      : parsed && Array.isArray((parsed as any).prospects)
        ? (parsed as any).prospects
        : [];

    if (!prospects.length) {
      return {
        success: false,
        error: "The AI did not return any structured prospects. Try broadening your criteria.",
        sources: res.sources,
      };
    }

    const cleaned: Prospect[] = prospects
      .filter((p: any) => p && p.company)
      .map((p: any) => ({
        company: String(p.company).trim(),
        website: (p.website || "").trim(),
        country: (p.country || "").trim(),
        industry: (p.industry || criteria.industry || "").trim(),
        size: (p.size || "").trim(),
        contactName: (p.contactName || "").trim(),
        contactRole: (p.contactRole || "").trim(),
        contactEmail: (p.contactEmail || "").trim(),
        whyFit: (p.whyFit || "").trim(),
        signals: (p.signals || "").trim(),
        score: typeof p.score === "number" ? p.score : Number(p.score) || 0,
        sourceUrl: (p.sourceUrl || "").trim(),
      }));

    return {
      success: true,
      prospects: cleaned,
      sources: res.sources,
      groundingBlocked: res.groundingBlocked,
    };
  } catch (error: any) {
    console.error("Error finding prospects:", error);
    return { success: false, error: error.message };
  }
}

export async function importProspectsToCrm(
  prospects: Prospect[],
): Promise<ImportProspectsResult> {
  try {
    await requirePermission("ai", "create");
    await connectToDatabase();

    if (!Array.isArray(prospects) || prospects.length === 0) {
      return { success: false, error: "No prospects selected." };
    }

    const batchId = `ai_${Date.now()}`;
    const docs: any[] = [];
    let skipped = 0;

    for (const p of prospects) {
      if (!p?.company) {
        skipped++;
        continue;
      }

      const derived = !p.contactEmail ? deriveEmailFromWebsite(p.website) : "";
      const email = (p.contactEmail || derived).trim().toLowerCase();
      if (!email) {
        // Lead.email is required; without an email we cannot store the prospect.
        skipped++;
        continue;
      }

      const tags = ["AI Prospect", batchId];
      if (derived) tags.push("email-derived");

      const contactName = p.contactName || p.company;

      docs.push({
        name: contactName,
        company: p.company,
        email,
        country: p.country || "",
        source: "outbound",
        serviceInterest: p.industry || "Custom Software Engineering",
        budget: "Not specified",
        priority: (p.score || 0) >= 80 ? "high" : "medium",
        status: "new",
        notes: [
          p.whyFit && `Why a fit: ${p.whyFit}`,
          p.signals && `Signals: ${p.signals}`,
          p.website && `Website: ${p.website}`,
          p.sourceUrl && `Source: ${p.sourceUrl}`,
          p.score ? `AI fit score: ${p.score}/100` : "",
        ]
          .filter(Boolean)
          .join("\n"),
        tags,
        importedBatchId: batchId,
        timeline: [
          {
            date: new Date(),
            note: `Discovered by AI Lead Finder (batch ${batchId}).`,
            author: "AI Copilot",
          },
        ],
      });
    }

    if (docs.length === 0) {
      return {
        success: false,
        insertedCount: 0,
        skippedCount: skipped,
        error: "None of the selected prospects had a usable contact email.",
      };
    }

    // Skip prospects that already exist in the CRM (by email).
    const emails = docs.map((d) => d.email);
    const existing = await Lead.find({ email: { $in: emails } }, { email: 1 }).lean();
    const existingSet = new Set((existing as any[]).map((l) => l.email));
    const toInsert = docs.filter((d) => !existingSet.has(d.email));
    skipped += docs.length - toInsert.length;

    let inserted = 0;
    if (toInsert.length > 0) {
      const result = await Lead.insertMany(toInsert, { ordered: false });
      inserted = result.length;
    }

    revalidatePath("/dashboard/leads");
    revalidatePath("/dashboard/ai");
    return { success: true, insertedCount: inserted, skippedCount: skipped };
  } catch (error: any) {
    console.error("Error importing prospects:", error);
    return { success: false, error: error.message };
  }
}

/* -------------------------------------------------------------------------- */
/*                            AI Outreach Composer                            */
/* -------------------------------------------------------------------------- */

export async function getOutreachQueue(): Promise<{ success: boolean; data: OutreachDraft[] }> {
  try {
    await requirePermission("ai", "read");
    await connectToDatabase();

    const drafts = await AiOutreach.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return { success: true, data: toPlain(drafts) as OutreachDraft[] };
  } catch (error: any) {
    console.error("Error loading outreach queue:", error);
    return { success: false, data: [] };
  }
}

export async function draftOutreachForLeads(
  leadIds: string[],
  options: DraftOutreachOptions = {},
): Promise<DraftOutreachResult> {
  try {
    await requirePermission("ai", "create");
    await connectToDatabase();

    if (!Array.isArray(leadIds) || leadIds.length === 0) {
      return { success: false, error: "Select at least one lead to draft outreach for." };
    }
    if (!isGeminiConfigured()) {
      return { success: false, configured: false, error: AI_DISABLED_MESSAGE };
    }

    const leads = await Lead.find({
      _id: { $in: leadIds },
      tags: { $ne: "unsubscribed" },
    })
      .limit(25)
      .lean();
    if (leads.length === 0) {
      return { success: false, error: "No matching leads found." };
    }

    const company = await buildCompanyContext();
    const tone = options.tone || "consultative and confident";
    const goal = options.goal || "Book a 20-minute discovery call";
    const model = getGeminiModel();

    const draftOne = async (lead: any) => {
      const recipientName = getRecipientName(lead.name, lead.company);
      const systemInstruction = `You are ${company.companyName}'s senior outbound account executive. You write short, personalised, non-spammy cold emails that sound human and specific. No fluff, no hype, no emojis. Always return strict JSON.`;

      const prompt = `Write a cold outreach email.

About us: ${company.companyName} — ${company.tagline}. ${company.positioning}
Our services: ${company.services.map((s) => s.title).join(", ") || "custom software engineering"}
Signature/contact email: ${company.contactEmail}

Recipient:
- Name: ${recipientName}
- Company: ${lead.company || "—"}
- Country: ${lead.country || "—"}
- Stated interest: ${lead.serviceInterest || "—"}
- Budget signal: ${lead.budget || "—"}
- Notes: ${lead.notes || "—"}

Requirements:
- Tone: ${tone}
- Primary goal: ${goal}
- Max ~140 words in the body, 3 short paragraphs.
- Open with something specific about them (not "I hope this email finds you well").
- Reference one concrete outcome or capability we offer relevant to their interest.
- One clear, low-friction call to action.
- No fabricated facts about the recipient. No placeholders like [Name] — use the data given.

Return ONLY JSON: { "subject": string, "body": string }`;

      const res = await geminiGenerate({
        prompt,
        systemInstruction,
        json: true,
        temperature: 0.8,
        maxOutputTokens: 1200,
      });

      if (!res.ok) {
        return { ok: false as const, lead, error: res.error };
      }

      const parsed = extractJson<{ subject: string; body: string }>(res.text);
      if (!parsed?.subject || !parsed?.body) {
        return { ok: false as const, lead, error: "Unparseable draft." };
      }

      return {
        ok: true as const,
        lead,
        recipientName,
        subject: parsed.subject.trim(),
        body: parsed.body.trim(),
      };
    };

    // Bounded concurrency to keep latency reasonable without hammering the API.
    const results: Awaited<ReturnType<typeof draftOne>>[] = [];
    const CHUNK = 4;
    for (let i = 0; i < leads.length; i += CHUNK) {
      const chunk = leads.slice(i, i + CHUNK);
      const settled = await Promise.all(chunk.map((l: any) => draftOne(l)));
      results.push(...settled);
    }

    const created: any[] = [];
    for (const r of results) {
      if (!r.ok) continue;
      const doc = await AiOutreach.create({
        leadId: r.lead._id,
        leadName: r.recipientName,
        company: r.lead.company || "",
        to: r.lead.email,
        subject: r.subject,
        body: r.body,
        status: "draft",
        tone,
        goal,
        aiModel: model,
        createdBy: "AI Copilot",
      });
      created.push(doc);
    }

    if (created.length === 0) {
      return {
        success: false,
        error:
          results.find((r) => !r.ok)?.error ||
          "No drafts could be generated.",
      };
    }

    revalidatePath("/dashboard/ai");
    return {
      success: true,
      created: created.length,
      drafts: toPlain(created) as OutreachDraft[],
    };
  } catch (error: any) {
    console.error("Error drafting outreach:", error);
    return { success: false, error: error.message };
  }
}

export async function updateOutreachDraft(
  id: string,
  data: { subject?: string; body?: string },
): Promise<{ success: boolean; error?: string }> {
  try {
    await requirePermission("ai", "update");
    await connectToDatabase();

    const existing = await AiOutreach.findById(id);
    if (!existing) return { success: false, error: "Draft not found." };
    if (existing.status === "sent" || existing.status === "sending") {
      return { success: false, error: "This email has already been sent." };
    }

    if (typeof data.subject === "string") existing.subject = data.subject;
    if (typeof data.body === "string") existing.body = data.body;
    await existing.save();

    revalidatePath("/dashboard/ai");
    return { success: true };
  } catch (error: any) {
    console.error("Error updating outreach draft:", error);
    return { success: false, error: error.message };
  }
}

export async function deleteOutreachDraft(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    await requirePermission("ai", "delete");
    await connectToDatabase();

    const existing = await AiOutreach.findById(id);
    if (!existing) return { success: false, error: "Draft not found." };
    if (existing.status === "sending") {
      return { success: false, error: "Cannot delete an email that is currently sending." };
    }

    await AiOutreach.findByIdAndDelete(id);
    revalidatePath("/dashboard/ai");
    return { success: true };
  } catch (error: any) {
    console.error("Error deleting outreach draft:", error);
    return { success: false, error: error.message };
  }
}

function renderOutreachHtml(body: string, to: string): string {
  const safeBody = body
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replace(/\n/g, "<br/>");

  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#09090b; color:#f4f4f5; padding:32px; border-radius:10px; max-width:640px; margin:0 auto;">
      <div style="font-family: monospace; font-size:16px; font-weight:800; letter-spacing:0.18em; text-transform:uppercase; margin-bottom:24px; color:#ffffff;">RIZMEC</div>
      <div style="line-height:1.7; color:#e4e4e7; font-size:14px;">${safeBody}</div>
      <div style="margin-top:28px; padding-top:18px; border-top:1px solid rgba(255,255,255,0.1); font-size:11px; color:#71717a; font-family: monospace;">
        You are receiving this because we believe RIZMEC can help your business.<br/>
        RIZMEC • Dhaka, Bangladesh<br/>
        <a href="${appBaseUrl()}/unsubscribe?email=${encodeURIComponent(to)}" style="color:#a1a1aa; text-decoration:underline;">Unsubscribe</a>
      </div>
    </div>
  `;
}

export async function approveAndSendOutreach(ids: string[]): Promise<SendOutreachResult> {
  try {
    const access = await requirePermission("ai", "update");
    await connectToDatabase();

    if (!Array.isArray(ids) || ids.length === 0) {
      return { success: false, error: "No emails selected for sending." };
    }

    const SMTP_HOST = process.env.SMTP_HOST || "smtp.gmail.com";
    const SMTP_PORT = Number(process.env.SMTP_PORT) || 465;
    const SMTP_USER = process.env.SMTP_USER || process.env.EMAIL_USER;
    const SMTP_PASS = process.env.SMTP_PASS || process.env.EMAIL_PASS;

    if (!SMTP_USER || !SMTP_PASS) {
      return {
        success: false,
        error:
          "SMTP is not configured. Set SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS in .env.local to send outreach.",
      };
    }

    const drafts = await AiOutreach.find({
      _id: { $in: ids },
      status: { $in: ["draft", "approved", "failed"] },
    });

    if (drafts.length === 0) {
      return { success: false, error: "No sendable drafts found in the selection." };
    }

    // Honour unsubscribe requests recorded on the CRM lead.
    const suppressedLeads = await Lead.find(
      { email: { $in: drafts.map((d) => d.to) }, tags: "unsubscribed" },
      { email: 1 },
    ).lean();
    const suppressed = new Set((suppressedLeads as any[]).map((l) => l.email));

    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });

    let sent = 0;
    let failed = 0;

    const BATCH = 5;
    for (let i = 0; i < drafts.length; i += BATCH) {
      const batch = drafts.slice(i, i + BATCH);
      await Promise.all(
        batch.map(async (draft) => {
          if (suppressed.has(draft.to)) {
            draft.status = "failed";
            draft.error = "Recipient unsubscribed from outreach emails.";
            await draft.save();
            failed++;
            return;
          }
          draft.status = "sending";
          await draft.save();
          try {
            await transporter.sendMail({
              from: `"RIZMEC" <${SMTP_USER}>`,
              to: draft.to,
              subject: draft.subject,
              html: renderOutreachHtml(draft.body, draft.to),
            });

            draft.status = "sent";
            draft.sentAt = new Date();
            draft.error = "";
            await draft.save();
            sent++;

            if (draft.leadId) {
              await Lead.findByIdAndUpdate(draft.leadId, {
                $push: {
                  timeline: {
                    date: new Date(),
                    note: `AI outreach email sent — "${draft.subject}"`,
                    author: access.name || "AI Copilot",
                  },
                },
                $set: { status: "contacted" },
              });
            }
          } catch (err: any) {
            draft.status = "failed";
            draft.error = err?.message || "Send failed.";
            await draft.save();
            failed++;
          }
        }),
      );
    }

    await Notification.create({
      title: `AI Outreach: ${sent} email${sent === 1 ? "" : "s"} sent`,
      message: `The AI Copilot dispatched ${sent} outreach email(s)${failed ? ` with ${failed} failure(s)` : ""}.`,
      type: "lead",
      link: "/dashboard/ai",
      isRead: false,
    });

    revalidatePath("/dashboard/ai");
    revalidatePath("/dashboard/leads");
    return { success: true, sent, failed };
  } catch (error: any) {
    console.error("Error sending outreach:", error);
    return { success: false, error: error.message };
  }
}

/* -------------------------------------------------------------------------- */
/*                                Unsubscribe                                 */
/* -------------------------------------------------------------------------- */

/**
 * Public action invoked from the /unsubscribe page linked in outreach emails.
 * Marks every matching CRM lead as suppressed so no future outreach is sent.
 * Intentionally unauthenticated — the recipient is not a dashboard user.
 */
export async function unsubscribeOutreachEmail(
  email: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const clean = (email || "").trim().toLowerCase();
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      return { success: false, error: "A valid email address is required." };
    }

    await connectToDatabase();

    await Lead.updateMany(
      { email: clean },
      {
        $addToSet: { tags: "unsubscribed" },
        $push: {
          timeline: {
            date: new Date(),
            note: "Unsubscribed from AI outreach emails.",
            author: "Recipient",
          },
        },
      },
    );

    revalidatePath("/dashboard/ai");
    return { success: true };
  } catch (error: any) {
    console.error("Error unsubscribing email:", error);
    return { success: false, error: error.message };
  }
}
