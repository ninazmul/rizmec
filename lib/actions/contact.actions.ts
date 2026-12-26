"use server";

import { connectToDatabase } from "@/lib/database";
import ContactMessage from "@/lib/database/models/contactMessage.model";
import Lead from "@/lib/database/models/lead.model";
import { requirePermission } from "@/lib/auth/rbac";
import { revalidatePath } from "next/cache";
import { getRecipientName } from "@/lib/utils";
import nodemailer from "nodemailer";
import { auth, currentUser } from "@clerk/nextjs/server";

const CONTACT_MESSAGE_STATUSES = new Set([
  "new",
  "read",
  "replied",
  "archived",
]);

export async function submitContactMessage(data: {
  name: string;
  company?: string;
  email: string;
  phone?: string;
  website?: string;
  country?: string;
  subject?: string;
  service?: string;
  budget?: string;
  timeline?: string;
  message: string;
  hp?: string; // Anti-spam honeypot
}) {
  try {
    // Spam protection: honeypot field must remain empty
    if (data.hp && data.hp.trim().length > 0) {
      return { success: true };
    }

    const cleanName = data.name?.trim();
    const cleanEmail = data.email?.trim().toLowerCase();
    const cleanMessage = data.message?.trim();

    if (!cleanName || cleanName.length < 2) {
      return { success: false, error: "Please enter your full name." };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      return { success: false, error: "Please provide a valid business email address." };
    }

    if (!cleanMessage || cleanMessage.length < 10) {
      return { success: false, error: "Please provide a brief description of your project (minimum 10 characters)." };
    }

    // Optional Clerk session integration if user is logged in
    let resolvedEmail = cleanEmail;
    try {
      const { userId } = await auth();
      if (userId) {
        const clerkUser = await currentUser();
        const primary =
          clerkUser?.emailAddresses?.find(
            (e) => e.id === clerkUser.primaryEmailAddressId,
          )?.emailAddress || clerkUser?.emailAddresses?.[0]?.emailAddress;
        if (primary) resolvedEmail = primary.toLowerCase();
      }
    } catch {
      // Unauthenticated submission is completely valid
    }

    await connectToDatabase();

    const messagePayload = {
      name: cleanName,
      company: data.company?.trim() || "",
      email: resolvedEmail,
      phone: data.phone?.trim() || "",
      website: data.website?.trim() || "",
      country: data.country?.trim() || "",
      service: data.service || "Custom Software Engineering",
      budget: data.budget || "To be scoped",
      timeline: data.timeline || "Flexible / Ongoing",
      message: cleanMessage,
    };

    // 1. Create ContactMessage record
    const message = await ContactMessage.create(messagePayload);

    // 2. Automatically create a Lead in the CRM
    await Lead.create({
      name: cleanName,
      company: data.company?.trim() || "",
      email: resolvedEmail,
      phone: data.phone?.trim() || "",
      country: data.country?.trim() || "",
      source: "website",
      serviceInterest: data.service || "Custom Software Engineering",
      budget: data.budget || "To be scoped",
      priority:
        data.budget?.includes("25k") || data.budget?.includes("10k")
          ? "high"
          : data.budget?.includes("< $2,500")
          ? "low"
          : "medium",
      status: "new",
      tags: ["Website Contact", data.service || "Software Engineering"],
      notes: `Country: ${data.country || "Not specified"}\nWebsite: ${data.website || "N/A"}\nTimeline: ${data.timeline || "Flexible"}\nBudget: ${data.budget || "N/A"}\nMessage: ${cleanMessage}`,
      timeline: [
        {
          date: new Date(),
          note: `Project inquiry received from website. Category: ${data.service || "General"}. Budget: ${data.budget || "N/A"}`,
          author: "Inquiry Webhook",
        },
      ],
    });

    // 3. Email Notification to Admin via Nodemailer
    const SMTP_HOST = process.env.SMTP_HOST || "smtp.gmail.com";
    const SMTP_PORT = Number(process.env.SMTP_PORT) || 465;
    const SMTP_USER = process.env.SMTP_USER || process.env.EMAIL_USER;
    const SMTP_PASS = process.env.SMTP_PASS || process.env.EMAIL_PASS;
    const CONTACT_RECEIVER = process.env.CONTACT_RECEIVER || "hello@rizmec.com";

    if (SMTP_USER && SMTP_PASS) {
      try {
        const transporter = nodemailer.createTransport({
          host: SMTP_HOST,
          port: SMTP_PORT,
          secure: SMTP_PORT === 465,
          auth: { user: SMTP_USER, pass: SMTP_PASS },
        });

        await transporter.sendMail({
          from: `"RIZMEC Alert" <${SMTP_USER}>`,
          to: CONTACT_RECEIVER,
          subject: `[NEW INQUIRY] ${data.name} from ${data.company || "Enterprise Client"} — RIZMEC`,
          html: `
            <div style="font-family: sans-serif; background: #09090b; color: #ffffff; padding: 28px; border-radius: 8px;">
              <h2 style="color: #ffffff; margin-bottom: 16px;">New Enterprise Engagement Request</h2>
              <p><strong>Name:</strong> ${data.name}</p>
              <p><strong>Company:</strong> ${data.company || "N/A"}</p>
              <p><strong>Email:</strong> ${resolvedEmail}</p>
              <p><strong>Phone:</strong> ${data.phone || "N/A"}</p>
              <p><strong>Service Focus:</strong> ${data.service || "N/A"}</p>
              <p><strong>Estimated Budget:</strong> ${data.budget || "N/A"}</p>
              <p><strong>Target Timeline:</strong> ${data.timeline || "N/A"}</p>
              <div style="margin-top: 16px; padding: 14px; background: #18181b; border-radius: 6px; border: 1px solid rgba(255,255,255,0.1);">
                <strong>Project Scope:</strong><br/>
                ${data.message.replace(/\n/g, "<br/>")}
              </div>
            </div>
          `,
        });
      } catch (mailErr) {
        console.error("Failed to send contact notification email:", mailErr);
      }
    }

    revalidatePath("/dashboard/leads");
    return { success: true, data: JSON.parse(JSON.stringify(message)) };
  } catch (error: any) {
    console.error("Error submitting contact message:", error);
    return { success: false, error: error.message };
  }
}

export async function getContactMessages() {
  try {
    await requirePermission("leads", "read");
    await connectToDatabase();

    const messages = await ContactMessage.find().sort({ createdAt: -1 }).lean();
    return { success: true, data: JSON.parse(JSON.stringify(messages)) };
  } catch (error: any) {
    console.error("Error fetching contact messages:", error);
    return { success: false, error: error.message, data: [] };
  }
}

export async function updateContactMessageStatus(
  id: string,
  status: string,
) {
  try {
    await requirePermission("leads", "update");
    if (!CONTACT_MESSAGE_STATUSES.has(status)) {
      return { success: false, error: "Invalid contact message status." };
    }
    await connectToDatabase();
    const updated = await ContactMessage.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true },
    ).lean();
    if (!updated) return { success: false, error: "Message not found" };
    revalidatePath("/dashboard/contact-messages");
    return { success: true, data: JSON.parse(JSON.stringify(updated)) };
  } catch (error: any) {
    console.error("Error updating contact message status:", error);
    return { success: false, error: error.message };
  }
}

export async function updateBulkContactMessageStatus(
  ids: string[],
  status: string,
) {
  try {
    await requirePermission("leads", "update");
    if (
      !Array.isArray(ids) ||
      ids.length === 0 ||
      ids.some((id) => typeof id !== "string") ||
      !CONTACT_MESSAGE_STATUSES.has(status)
    ) {
      return { success: false, error: "Select messages and a valid status." };
    }

    const uniqueIds = [...new Set(ids)];
    if (uniqueIds.some((id) => !/^[a-f\d]{24}$/i.test(id))) {
      return { success: false, error: "One or more selected messages are invalid." };
    }

    await connectToDatabase();
    const result = await ContactMessage.updateMany(
      { _id: { $in: uniqueIds } },
      { $set: { status } },
      { runValidators: true },
    );

    revalidatePath("/dashboard/contact-messages");
    return {
      success: true,
      updatedCount: result.modifiedCount,
      skippedCount: uniqueIds.length - result.matchedCount,
    };
  } catch (error: any) {
    console.error("Error updating bulk contact message status:", error);
    return { success: false, error: error.message };
  }
}

export async function sendBulkContactMessageEmail(
  ids: string[],
  subject: string,
  body: string,
) {
  try {
    const access = await requirePermission("leads", "update");
    if (
      !Array.isArray(ids) ||
      ids.length === 0 ||
      ids.length > 50 ||
      ids.some((id) => typeof id !== "string")
    ) {
      return { success: false, error: "Select between 1 and 50 messages to email." };
    }

    const uniqueIds = [...new Set(ids)];
    if (uniqueIds.some((id) => !/^[a-f\d]{24}$/i.test(id))) {
      return { success: false, error: "One or more selected messages are invalid." };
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

    await connectToDatabase();
    const messages = await ContactMessage.find({ _id: { $in: uniqueIds } })
      .select("name company email")
      .lean();
    if (messages.length === 0) {
      return { success: false, error: "No selected contact messages were found." };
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

    let sentCount = 0;
    let failedCount = 0;
    const sentMessageIds: string[] = [];
    const batchSize = 5;

    for (let i = 0; i < messages.length; i += batchSize) {
      const batch = messages.slice(i, i + batchSize);
      await Promise.all(
        batch.map(async (message) => {
          const name = getRecipientName(message.name, message.company);
          const company = String(message.company || "");
          const personalizedSubject = cleanSubject
            .replaceAll("{{name}}", name)
            .replaceAll("{{company}}", company)
            .replace(/[\r\n]+/g, " ")
            .slice(0, 200);
          const safeBody = escapeHtml(cleanBody)
            .replaceAll("{{name}}", escapeHtml(name))
            .replaceAll("{{company}}", escapeHtml(company))
            .replace(/\r?\n/g, "<br/>");

          try {
            await transporter.sendMail({
              from: `"RIZMEC" <${smtpUser}>`,
              to: message.email,
              subject: personalizedSubject,
              html: `<div style="font-family: sans-serif; line-height: 1.6; color: #18181b;">${safeBody}</div>`,
            });
            sentCount++;
            sentMessageIds.push(String(message._id));
          } catch (error) {
            console.error(`Error replying to contact message ${message._id}:`, error);
            failedCount++;
          }
        }),
      );
    }

    transporter.close();
    let statusUpdateError: string | undefined;
    let statusUpdatedCount = 0;
    if (sentMessageIds.length > 0) {
      try {
        const statusResult = await ContactMessage.updateMany(
          { _id: { $in: sentMessageIds } },
          { $set: { status: "replied" } },
          { runValidators: true },
        );
        statusUpdatedCount = statusResult.matchedCount;
      } catch (error) {
        console.error("Failed to mark contact messages replied after email:", error);
        statusUpdateError =
          "Email was sent, but contact message status could not be updated. Refresh and check the messages.";
      }
    }

    revalidatePath("/dashboard/contact-messages");
    return {
      success: true,
      sentCount,
      failedCount,
      skippedCount: uniqueIds.length - messages.length,
      statusUpdatedIds: statusUpdateError ? [] : sentMessageIds,
      statusUpdatedCount,
      statusUpdateError,
    };
  } catch (error: any) {
    console.error("Error sending bulk contact message email:", error);
    return { success: false, error: error.message };
  }
}

export async function deleteContactMessage(id: string) {
  try {
    await requirePermission("leads", "delete");
    await connectToDatabase();
    await ContactMessage.findByIdAndDelete(id);
    revalidatePath("/dashboard/contact-messages");
    return { success: true };
  } catch (error: any) {
    console.error("Error deleting contact message:", error);
    return { success: false, error: error.message };
  }
}

export async function deleteBulkContactMessages(ids: string[]) {
  try {
    await requirePermission("leads", "delete");
    if (
      !Array.isArray(ids) ||
      ids.length === 0 ||
      ids.some((id) => typeof id !== "string")
    ) {
      return { success: false, error: "Select at least one contact message to delete." };
    }

    const uniqueIds = [...new Set(ids)];
    if (uniqueIds.some((id) => !/^[a-f\d]{24}$/i.test(id))) {
      return { success: false, error: "One or more selected messages are invalid." };
    }

    await connectToDatabase();
    const result = await ContactMessage.deleteMany({
      _id: { $in: uniqueIds },
    });

    revalidatePath("/dashboard/contact-messages");
    return {
      success: true,
      deletedCount: result.deletedCount,
      skippedCount: uniqueIds.length - result.deletedCount,
    };
  } catch (error: any) {
    console.error("Error deleting bulk contact messages:", error);
    return { success: false, error: error.message };
  }
}
