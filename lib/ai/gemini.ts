// ==============================================================================
// RIZMEC // Google Gemini Client
// Thin, dependency-free REST wrapper around the Gemini generateContent API.
// Supports Google Search grounding (for live prospect research) and JSON output.
// ==============================================================================

const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

export const AI_DISABLED_MESSAGE =
  "AI is not configured. Add GEMINI_API_KEY to .env.local and restart the server (see docs/AI_SETUP.md).";

export interface GeminiSource {
  title: string;
  uri: string;
}

export interface GeminiGenerateOptions {
  prompt: string;
  systemInstruction?: string;
  /** Enable Google Search grounding (returns live web sources). */
  grounding?: boolean;
  /** Request strict JSON output. Ignored when `grounding` is enabled, because
   *  the API cannot combine grounding with a JSON response mime type. */
  json?: boolean;
  temperature?: number;
  maxOutputTokens?: number;
  model?: string;
}

export interface GeminiGenerateResult {
  ok: boolean;
  text: string;
  sources: GeminiSource[];
  /** Set when Google Search grounding was requested but the current Gemini plan
   *  blocks it (HTTP 429). The answer was produced without live search. */
  groundingBlocked?: boolean;
  error?: string;
}

export function getGeminiApiKey(): string {
  return process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "";
}

export function getGeminiModel(): string {
  return process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
}

export function isGeminiConfigured(): boolean {
  return Boolean(getGeminiApiKey());
}

/**
 * Calls Gemini's generateContent endpoint. Never throws — always resolves with
 * an `ok` flag so callers can render a friendly error state.
 */
export async function geminiGenerate(
  options: GeminiGenerateOptions,
): Promise<GeminiGenerateResult> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    return {
      ok: false,
      text: "",
      sources: [],
      error: "GEMINI_API_KEY is not configured. Add it to .env.local (see docs/AI_SETUP.md).",
    };
  }

  const model = options.model || getGeminiModel();
  const url = `${GEMINI_API_BASE}/${model}:generateContent`;

  const buildBody = (grounding: boolean): Record<string, unknown> => {
    const generationConfig: Record<string, unknown> = {
      temperature: options.temperature ?? 0.7,
      maxOutputTokens: options.maxOutputTokens ?? 4096,
    };
    // The API rejects `responseMimeType` when tools (grounding) are present.
    if (options.json && !grounding) {
      generationConfig.responseMimeType = "application/json";
    }

    const body: Record<string, unknown> = {
      contents: [{ role: "user", parts: [{ text: options.prompt }] }],
      generationConfig,
    };
    if (options.systemInstruction) {
      body.systemInstruction = { parts: [{ text: options.systemInstruction }] };
    }
    if (grounding) {
      body.tools = [{ google_search: {} }];
    }
    return body;
  };

  type CallResult = {
    status: number;
    ok: boolean;
    data: any;
    networkError?: string;
  };

  const call = async (grounding: boolean): Promise<CallResult> => {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify(buildBody(grounding)),
        cache: "no-store",
      });
      const data: any = await res.json().catch(() => null);
      return { status: res.status, ok: res.ok, data };
    } catch (err: any) {
      return {
        status: 0,
        ok: false,
        data: null,
        networkError: err?.message || "Network error while contacting Gemini.",
      };
    }
  };

  const isQuotaBlocked = (r: CallResult) =>
    r.status === 429 || r.data?.error?.status === "RESOURCE_EXHAUSTED";

  // Google Search grounding requires a billed plan. When it is blocked by the
  // current plan, transparently retry once without grounding so the feature
  // still answers (just without live search sources).
  let groundingBlocked = false;
  let result = await call(Boolean(options.grounding));
  if (options.grounding && !result.ok && isQuotaBlocked(result)) {
    groundingBlocked = true;
    result = await call(false);
  }

  if (result.networkError) {
    return { ok: false, text: "", sources: [], error: result.networkError };
  }

  if (!result.ok) {
    const message =
      result.data?.error?.message ||
      `Gemini request failed with status ${result.status}.`;
    return { ok: false, text: "", sources: [], groundingBlocked, error: message };
  }

  const candidate = result.data?.candidates?.[0];
  const text =
    candidate?.content?.parts
      ?.map((p: any) => p?.text)
      .filter(Boolean)
      .join("\n")
      .trim() || "";

  const chunks = candidate?.groundingMetadata?.groundingChunks || [];
  const sources: GeminiSource[] = chunks
    .map((c: any) => ({ title: c?.web?.title || "", uri: c?.web?.uri || "" }))
    .filter((s: GeminiSource) => Boolean(s.uri));

  if (!text) {
    const blockReason = result.data?.promptFeedback?.blockReason;
    return {
      ok: false,
      text: "",
      sources,
      groundingBlocked,
      error: blockReason
        ? `Request blocked by Gemini safety filters (${blockReason}).`
        : "Gemini returned an empty response.",
    };
  }

  return { ok: true, text, sources, groundingBlocked };
}

/**
 * Leniently extracts the first JSON object/array from a model response,
 * tolerating markdown code fences and surrounding prose.
 */
export function extractJson<T>(raw: string): T | null {
  if (!raw) return null;
  let text = raw.trim();

  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) text = fence[1].trim();

  try {
    return JSON.parse(text) as T;
  } catch {
    // Fall through to bracket scanning.
  }

  const firstObj = text.indexOf("{");
  const firstArr = text.indexOf("[");
  let start = -1;
  if (firstArr !== -1 && (firstObj === -1 || firstArr < firstObj)) start = firstArr;
  else start = firstObj;
  if (start === -1) return null;

  const openChar = text[start];
  const closeChar = openChar === "[" ? "]" : "}";
  const end = text.lastIndexOf(closeChar);
  if (end <= start) return null;

  try {
    return JSON.parse(text.slice(start, end + 1)) as T;
  } catch {
    return null;
  }
}

/** Removes ```json fences and trims, for text outputs that should render clean. */
export function stripFences(raw: string): string {
  if (!raw) return "";
  const fence = raw.trim().match(/```(?:\w+)?\s*([\s\S]*?)```/);
  return (fence ? fence[1] : raw).trim();
}

// ==============================================================================
// Tool calling (function calling) — powers the dashboard automation assistant.
// ==============================================================================

export interface GeminiToolDeclaration {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
}

/** A single conversation turn. Roles are limited to "user" and "model". */
export interface GeminiContent {
  role: "user" | "model";
  /** Raw parts. When echoing a model turn back, pass the exact parts we returned
   *  so Gemini's `thoughtSignature` is preserved (required for tools to work). */
  parts: any[];
}

export interface GeminiFunctionCall {
  name: string;
  args: Record<string, any>;
}

export interface GeminiTurnResult {
  ok: boolean;
  text: string;
  /** Raw model parts, preserved verbatim for safe echo-back on the next turn. */
  parts: any[];
  functionCalls: GeminiFunctionCall[];
  error?: string;
}

export interface GeminiTurnOptions {
  contents: GeminiContent[];
  systemInstruction?: string;
  tools?: GeminiToolDeclaration[];
  temperature?: number;
  maxOutputTokens?: number;
  model?: string;
}

/**
 * Multi-turn generateContent call that supports tool (function) declarations.
 * Never throws — always resolves with an `ok` flag.
 */
export async function geminiTurn(
  options: GeminiTurnOptions,
): Promise<GeminiTurnResult> {
  const empty: GeminiTurnResult = {
    ok: false,
    text: "",
    parts: [],
    functionCalls: [],
  };

  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    return {
      ...empty,
      error:
        "GEMINI_API_KEY is not configured. Add it to .env.local (see docs/AI_SETUP.md).",
    };
  }

  const model = options.model || getGeminiModel();
  const url = `${GEMINI_API_BASE}/${model}:generateContent`;

  const body: Record<string, unknown> = {
    contents: options.contents,
    generationConfig: {
      temperature: options.temperature ?? 0.6,
      maxOutputTokens: options.maxOutputTokens ?? 4096,
    },
  };
  if (options.systemInstruction) {
    body.systemInstruction = { parts: [{ text: options.systemInstruction }] };
  }
  if (options.tools && options.tools.length > 0) {
    body.tools = [{ functionDeclarations: options.tools }];
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const data: any = await res.json().catch(() => null);

    if (!res.ok) {
      return {
        ...empty,
        error:
          data?.error?.message ||
          `Gemini request failed with status ${res.status}.`,
      };
    }

    const candidate = data?.candidates?.[0];
    const parts: any[] = candidate?.content?.parts || [];
    const text =
      parts
        .map((p: any) => p?.text)
        .filter(Boolean)
        .join("\n")
        .trim() || "";
    const functionCalls: GeminiFunctionCall[] = parts
      .filter((p: any) => p?.functionCall?.name)
      .map((p: any) => ({
        name: p.functionCall.name,
        args: p.functionCall.args || {},
      }));

    return { ok: true, text, parts, functionCalls };
  } catch (err: any) {
    return {
      ...empty,
      error: err?.message || "Network error while contacting Gemini.",
    };
  }
}
