"use server";

import { connectToDatabase } from "@/lib/database";
import Lead, { ILead } from "@/lib/database/models/lead.model";
import { requirePermission } from "@/lib/auth/rbac";
import { revalidatePath } from "next/cache";
import { getRecipientName } from "@/lib/utils";
import nodemailer from "nodemailer";

export async function getLeads(params?: {
  status?: string;
  priority?: string;
  search?: string;
  limit?: number;
  skip?: number;
}) {
  try {
    await requirePermission("leads", "read");
    await connectToDatabase();

    const query: any = {};
    if (params?.status && params.status !== "all") query.status = params.status;
    if (params?.priority && params.priority !== "all") query.priority = params.priority;

    if (params?.search) {
      const regex = new RegExp(params.search, "i");
      query.$or = [{ name: regex }, { company: regex }, { email: regex }, { tags: regex }];
    }

    const total = await Lead.countDocuments(query);
    let q = Lead.find(query).sort({ createdAt: -1 });

    if (params?.skip) q = q.skip(params.skip);
    if (params?.limit) q = q.limit(params.limit);

    const leads = await q.lean();
    return { success: true, data: JSON.parse(JSON.stringify(leads)), total };
  } catch (error: any) {
    console.error("Error fetching leads:", error);
    return { success: false, error: error.message, data: [], total: 0 };
  }
}

export async function createLead(data: Partial<ILead>) {
  try {
    await requirePermission("leads", "create");
    await connectToDatabase();

    const newLead = await Lead.create({
      ...data,
      timeline: [
        {
          date: new Date(),
          note: `Lead created manually: ${data.serviceInterest || "General Inquiry"}`,
          author: "Admin",
        },
      ],
    });

    revalidatePath("/dashboard/leads");
    return { success: true, data: JSON.parse(JSON.stringify(newLead)) };
  } catch (error: any) {
    console.error("Error creating lead:", error);
    return { success: false, error: error.message };
  }
}

export async function updateLead(
  id: string,
  data: Partial<ILead>,
  timelineNote?: string,
) {
  try {
    const access = await requirePermission("leads", "update");
    await connectToDatabase();

    const updateQuery: any = { $set: data };

    if (timelineNote) {
      updateQuery.$push = {
        timeline: {
          date: new Date(),
          note: timelineNote,
          author: access.name || "Admin",
        },
      };
    }

    const updated = await Lead.findByIdAndUpdate(id, updateQuery, { new: true }).lean();
    revalidatePath("/dashboard/leads");
    return { success: true, data: JSON.parse(JSON.stringify(updated)) };
  } catch (error: any) {
    console.error("Error updating lead:", error);
    return { success: false, error: error.message };
  }
}

export async function deleteLead(id: string) {
  try {
    await requirePermission("leads", "delete");
    await connectToDatabase();

    await Lead.findByIdAndDelete(id);
    revalidatePath("/dashboard/leads");
    return { success: true };
  } catch (error: any) {
    console.error("Error deleting lead:", error);
    return { success: false, error: error.message };
  }
}

export async function updateBulkLeadStatus(leadIds: string[], status: string) {
  try {
    const access = await requirePermission("leads", "update");
    await connectToDatabase();

    if (
      !Array.isArray(leadIds) ||
      leadIds.length === 0 ||
      leadIds.length > 50 ||
      leadIds.some((id) => typeof id !== "string")
    ) {
      return { success: false, error: "Select between 1 and 50 leads to update." };
    }

    const validStatuses = [
      "new",
      "contacted",
      "qualified",
      "proposal",
      "negotiation",
      "won",
      "lost",
    ];
    if (!validStatuses.includes(status)) {
      return { success: false, error: "Select a valid lead status." };
    }

    const uniqueLeadIds = [...new Set(leadIds)];
    if (uniqueLeadIds.some((id) => !/^[a-f\d]{24}$/i.test(id))) {
      return { success: false, error: "One or more selected leads are invalid." };
    }

    const result = await Lead.updateMany(
      { _id: { $in: uniqueLeadIds } },
      {
        $set: { status },
        $push: {
          timeline: {
            date: new Date(),
            note: `Status changed to ${status} via bulk action.`,
            author: access.name || "Admin",
          },
        },
      },
    );

    revalidatePath("/dashboard/leads");
    return {
      success: true,
      updatedCount: result.modifiedCount,
      skippedCount: uniqueLeadIds.length - result.matchedCount,
    };
  } catch (error: any) {
    console.error("Error updating bulk lead status:", error);
    return { success: false, error: error.message };
  }
}

export async function sendBulkLeadEmail(
  leadIds: string[],
  subject: string,
  body: string,
) {
  try {
    const access = await requirePermission("leads", "update");
    await connectToDatabase();

    if (
      !Array.isArray(leadIds) ||
      leadIds.length === 0 ||
      leadIds.length > 50 ||
      leadIds.some((id) => typeof id !== "string")
    ) {
      return { success: false, error: "Select between 1 and 50 leads to email." };
    }

    const uniqueLeadIds = [...new Set(leadIds)];
    if (uniqueLeadIds.some((id) => !/^[a-f\d]{24}$/i.test(id))) {
      return { success: false, error: "One or more selected leads are invalid." };
    }

    const cleanSubject = typeof subject === "string" ? subject.trim() : "";
    const cleanBody = typeof body === "string" ? body.trim() : "";
    if (
      !cleanSubject ||
      cleanSubject.length > 200 ||
      /[\r\n]/.test(cleanSubject) ||
      !cleanBody ||
      cleanBody.length > 10_000
    ) {
      return {
        success: false,
        error: "Enter a subject (up to 200 characters) and message (up to 10,000 characters).",
      };
    }

    const smtpUser = process.env.SMTP_USER || process.env.EMAIL_USER;
    const smtpPass = process.env.SMTP_PASS || process.env.EMAIL_PASS;
    if (!smtpUser || !smtpPass) {
      return {
        success: false,
        error: "SMTP is not configured. Set SMTP_USER and SMTP_PASS to send email.",
      };
    }

    const leads = await Lead.find({
      _id: { $in: uniqueLeadIds },
      tags: { $ne: "unsubscribed" },
    })
      .select("name company email")
      .lean();

    if (leads.length === 0) {
      return {
        success: false,
        error: "No eligible selected leads found. Unsubscribed leads are excluded.",
      };
    }

    const smtpPort = Number(process.env.SMTP_PORT) || 465;
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user: smtpUser, pass: smtpPass },
    });

    const escapeHtml = (value: string) =>
      value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
    const baseUrl = (
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.NEXT_PUBLIC_SERVER_URL ||
      "https://rizmec.com"
    ).replace(/\/$/, "");

    let sentCount = 0;
    let failedCount = 0;
    const sentLeadIds: string[] = [];
    const batchSize = 5;

    for (let i = 0; i < leads.length; i += batchSize) {
      const batch = leads.slice(i, i + batchSize);
      await Promise.all(
        batch.map(async (lead) => {
          const name = getRecipientName(lead.name, lead.company);
          const company = String(lead.company || "Partner");
          const personalizedSubject = cleanSubject
            .replaceAll("{{name}}", name)
            .replaceAll("{{company}}", company)
            .replace(/[\r\n]+/g, " ")
            .slice(0, 200);
          const safeBody = escapeHtml(cleanBody)
            .replaceAll("{{name}}", escapeHtml(name))
            .replaceAll("{{company}}", escapeHtml(company))
            .replace(/\r?\n/g, "<br/>");
          const unsubscribeUrl = `${baseUrl}/unsubscribe?email=${encodeURIComponent(lead.email)}`;

          try {
            await transporter.sendMail({
              from: `"RIZMEC" <${smtpUser}>`,
              to: lead.email,
              subject: personalizedSubject,
              html: `
                <div style="font-family: sans-serif; line-height: 1.6; color: #18181b;">
                  <div>${safeBody}</div>
                  <hr style="margin-top: 24px; border: 0; border-top: 1px solid #e4e4e7;" />
                  <p style="font-size: 12px; color: #71717a;">
                    You are receiving this message because you interacted with RIZMEC.
                    <a href="${unsubscribeUrl}">Unsubscribe</a>
                  </p>
                </div>
              `,
            });
            sentCount++;
            sentLeadIds.push(String(lead._id));
          } catch (error) {
            console.error(`Error emailing lead ${lead._id}:`, error);
            failedCount++;
          }
        }),
      );
    }

    transporter.close();
    let statusUpdateError: string | undefined;
    let statusUpdatedCount = 0;
    if (sentLeadIds.length > 0) {
      try {
        const statusResult = await Lead.updateMany(
          { _id: { $in: sentLeadIds } },
          {
            $set: { status: "contacted" },
            $push: {
              timeline: {
                date: new Date(),
                note: `Bulk email sent: "${cleanSubject}"`,
                author: access.name || "Admin",
              },
            },
          },
        );
        statusUpdatedCount = statusResult.modifiedCount;
      } catch (error) {
        console.error("Failed to update leads after bulk email:", error);
        statusUpdateError =
          "Email was sent, but lead status could not be updated. Refresh and check the records.";
      }
    }

    revalidatePath("/dashboard/leads");
    return {
      success: true,
      sentCount,
      failedCount,
      skippedCount: uniqueLeadIds.length - leads.length,
      statusUpdatedIds: statusUpdateError ? [] : sentLeadIds,
      statusUpdatedCount,
      statusUpdateError,
    };
  } catch (error: any) {
    console.error("Error sending bulk lead email:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Bulk CSV Lead Import with Duplicate Detection & Batch Processing
 */
export async function importLeadsBatch(
  leads: Array<{
    name: string;
    company?: string;
    email: string;
    phone?: string;
    country?: string;
    source?: string;
    serviceInterest?: string;
    budget?: string;
    priority?: string;
  }>,
) {
  try {
    await requirePermission("leads", "create");
    await connectToDatabase();

    if (!Array.isArray(leads) || leads.length === 0) {
      return { success: false, error: "No lead records provided for import." };
    }

    const batchId = `import_${Date.now()}`;
    const cleanEmails = leads
      .map((l) => l.email?.trim().toLowerCase())
      .filter(Boolean);

    // Efficient duplicate detection against existing DB emails in one query
    const existingLeads = await Lead.find(
      { email: { $in: cleanEmails } },
      { email: 1 },
    ).lean();
    const existingEmailSet = new Set(existingLeads.map((l) => l.email.toLowerCase()));

    const leadsToInsert: any[] = [];
    const skippedDuplicates: string[] = [];

    for (const item of leads) {
      const email = item.email?.trim().toLowerCase();
      if (!email || !item.name?.trim()) continue;

      if (existingEmailSet.has(email)) {
        skippedDuplicates.push(email);
        continue;
      }

      // Add to set to prevent duplicates within the same import file
      existingEmailSet.add(email);

      leadsToInsert.push({
        name: item.name.trim(),
        company: item.company?.trim() || "",
        email: email,
        phone: item.phone?.trim() || "",
        country: item.country?.trim() || "",
        source: item.source || "import",
        serviceInterest: item.serviceInterest || "Digital Engineering",
        budget: item.budget || "Enterprise",
        priority: item.priority || "medium",
        status: "new",
        tags: ["Imported Batch", batchId],
        importedBatchId: batchId,
        timeline: [
          {
            date: new Date(),
            note: `Bulk imported via CSV (Batch: ${batchId})`,
            author: "Import System",
          },
        ],
      });
    }

    let insertedCount = 0;
    if (leadsToInsert.length > 0) {
      // Efficient MongoDB batch insert
      const result = await Lead.insertMany(leadsToInsert, { ordered: false });
      insertedCount = result.length;
    }

    revalidatePath("/dashboard/leads");
    return {
      success: true,
      batchId,
      insertedCount,
      skippedCount: skippedDuplicates.length,
      skippedEmails: skippedDuplicates.slice(0, 20), // summary preview
    };
  } catch (error: any) {
    console.error("Error batch importing leads:", error);
    return { success: false, error: error.message };
  }
}
