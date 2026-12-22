"use server";

import { connectToDatabase } from "@/lib/database";
import AiAssistantMessage from "@/lib/database/models/aiAssistantMessage.model";
import { requireDashboardAccess } from "@/lib/auth/rbac";
import { hasPermission } from "@/lib/auth/rbac-rules";
import { isGeminiConfigured, AI_DISABLED_MESSAGE } from "@/lib/ai/gemini";
import { runAssistantTurn } from "@/lib/ai/assistant/agent";
import type { AssistantAskResult, AssistantMessage } from "@/lib/ai/assistant/types";

const HISTORY_LIMIT = 50;
const CONTEXT_LIMIT = 12;

/** The assistant is restricted to admins / super admins (ai:create). */
async function requireAssistantAccess() {
  const access = await requireDashboardAccess("/sign-in");
  if (!hasPermission(access, "ai", "create")) {
    throw new Error(
      "Forbidden: the automation assistant is limited to administrators.",
    );
  }
  return access;
}

export async function getAssistantHistory(): Promise<{
  success: boolean;
  data: AssistantMessage[];
  error?: string;
}> {
  try {
    await requireAssistantAccess();
    await connectToDatabase();
    const docs = await AiAssistantMessage.find()
      .sort({ createdAt: -1 })
      .limit(HISTORY_LIMIT)
      .lean();
    const data = JSON.parse(JSON.stringify(docs)).reverse() as AssistantMessage[];
    return { success: true, data };
  } catch (error: any) {
    return { success: false, data: [], error: error.message };
  }
}

export async function clearAssistantHistory(): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    await requireAssistantAccess();
    await connectToDatabase();
    await AiAssistantMessage.deleteMany({});
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function askDashboardAssistant(
  message: string,
): Promise<AssistantAskResult> {
  try {
    await requireAssistantAccess();

    const clean = (message || "").trim();
    if (!clean) {
      return { success: false, error: "Enter an instruction for the assistant." };
    }
    if (!isGeminiConfigured()) {
      return { success: false, error: AI_DISABLED_MESSAGE };
    }

    await connectToDatabase();
    const recent = await AiAssistantMessage.find()
      .sort({ createdAt: -1 })
      .limit(CONTEXT_LIMIT)
      .lean();
    const history = JSON.parse(JSON.stringify(recent))
      .reverse()
      .map((m: any) => ({ role: m.role, content: m.content }));

    const outcome = await runAssistantTurn(history, clean);
    if (!outcome.ok) {
      return { success: false, error: outcome.error || "The assistant could not respond." };
    }

    await AiAssistantMessage.create({ role: "user", content: clean, actions: [] });
    await AiAssistantMessage.create({
      role: "assistant",
      content: outcome.reply,
      actions: outcome.actions,
    });

    return {
      success: true,
      reply: outcome.reply,
      actions: outcome.actions,
      navigateTo: outcome.navigateTo,
    };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
