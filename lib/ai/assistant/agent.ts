// ==============================================================================
// RIZMEC // Dashboard Assistant — Agent Loop
// Runs a bounded Gemini tool-calling loop that executes dashboard actions until
// the model produces a final natural-language answer.
// ==============================================================================

import { geminiTurn, type GeminiContent } from "@/lib/ai/gemini";
import {
  getAssistantToolDeclarations,
  hasAssistantTool,
  runAssistantTool,
} from "./tools";
import type { AssistantAction, AssistantTurnOutcome } from "./types";

export type { AssistantAction, AssistantTurnOutcome };

export const ASSISTANT_SYSTEM_INSTRUCTION = `You are RIZMEC's autonomous dashboard operations assistant.
You sit on top of a live business dashboard (CRM, clients, projects, quotations, invoices, services, products, team, testimonials, mailing campaigns, notifications and company settings).

Rules:
- The user has granted FULL AUTONOMY. When they ask you to do something, execute it immediately using the provided tools. Do NOT ask for confirmation.
- Chain tools as needed. When you need a record id you do not have, first call the matching list_* tool, then act on the id you find. Never invent ids, emails or numbers.
- Prefer real data: read before you claim. If a tool returns an error, adapt and try another approach, then report honestly.
- Destructive actions (delete_*) are allowed, but only when the user clearly asked for them.
- After acting, reply with a short, concrete confirmation of exactly what changed (names, ids, totals). Use plain, professional language, no emojis, no hype.
- If the request is ambiguous about which record is meant, ask a single clarifying question instead of guessing.
- Keep replies concise. Use short bullet lists only when listing several items.`;

const MAX_STEPS = 8;
const MAX_HISTORY = 12;
const MAX_RESULT_CHARS = 4000;

/** Trims a tool result so it cannot blow up the model's context window. */
function clampResult(result: unknown): unknown {
  try {
    const json = JSON.stringify(result ?? null);
    if (json.length <= MAX_RESULT_CHARS) return result;
    return { truncated: true, preview: json.slice(0, MAX_RESULT_CHARS) };
  } catch {
    return { note: "Unserialisable result" };
  }
}

export async function runAssistantTurn(
  history: { role: "user" | "assistant"; content: string }[],
  message: string,
): Promise<AssistantTurnOutcome> {
  const tools = getAssistantToolDeclarations();

  const contents: GeminiContent[] = [];
  for (const turn of history.slice(-MAX_HISTORY)) {
    if (!turn.content) continue;
    contents.push({
      role: turn.role === "user" ? "user" : "model",
      parts: [{ text: turn.content }],
    });
  }
  contents.push({ role: "user", parts: [{ text: message }] });

  const actions: AssistantAction[] = [];
  let navigateTo: string | undefined;

  for (let step = 0; step < MAX_STEPS; step++) {
    const res = await geminiTurn({
      contents,
      systemInstruction: ASSISTANT_SYSTEM_INSTRUCTION,
      tools,
      temperature: 0.4,
      maxOutputTokens: 3000,
    });

    if (!res.ok) {
      return { ok: false, reply: "", actions, error: res.error };
    }

    // Echo the model's raw turn back so thought signatures survive.
    if (res.parts.length > 0) {
      contents.push({ role: "model", parts: res.parts });
    }

    if (res.functionCalls.length === 0) {
      return {
        ok: true,
        reply: res.text || "Done.",
        actions,
        navigateTo,
      };
    }

    const responseParts: any[] = [];
    for (const call of res.functionCalls) {
      if (!hasAssistantTool(call.name)) {
        responseParts.push({
          functionResponse: {
            name: call.name,
            response: { error: `Unknown tool "${call.name}".` },
          },
        });
        continue;
      }

      try {
        const outcome = await runAssistantTool(call.name, call.args || {});
        if (outcome.navigateTo) navigateTo = outcome.navigateTo;
        actions.push({ tool: call.name, summary: outcome.summary, ok: true });
        responseParts.push({
          functionResponse: {
            name: call.name,
            response: {
              summary: outcome.summary,
              data: clampResult(outcome.result),
            },
          },
        });
      } catch (err: any) {
        const message = err?.message || "Action failed.";
        actions.push({ tool: call.name, summary: message, ok: false });
        responseParts.push({
          functionResponse: {
            name: call.name,
            response: { error: message },
          },
        });
      }
    }

    contents.push({ role: "user", parts: responseParts });
  }

  return {
    ok: true,
    reply:
      "I've carried out the requested actions. If you need anything else, just ask.",
    actions,
    navigateTo,
  };
}
