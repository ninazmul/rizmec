"use client";

import React, { useRef, useState, useEffect } from "react";
import {
  Send,
  Loader2,
  MessageSquare,
  Trash2,
  ExternalLink,
  Sparkles,
  AlertTriangle,
} from "lucide-react";
import toast from "react-hot-toast";
import { askStrategyAdvisor, clearAdvisorHistory } from "@/lib/actions/ai.actions";
import type { AdvisorMessage } from "@/lib/ai/types";

const SUGGESTIONS = [
  "What should I do this week to land my first global client?",
  "Which of my current leads is most likely to close, and how should I approach them?",
  "How should I position RIZMEC against cheaper dev agencies?",
  "Build me a 30-day outbound plan to reach US SaaS founders.",
  "How do I price a custom platform project for a European client?",
];

export default function AdvisorPanel({
  configured,
  initialHistory,
}: {
  configured: boolean;
  initialHistory: AdvisorMessage[];
}) {
  const [messages, setMessages] = useState<AdvisorMessage[]>(initialHistory);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [groundingBlocked, setGroundingBlocked] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const ask = async (question: string) => {
    const clean = question.trim();
    if (!clean || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: clean }]);
    setLoading(true);

    const res = await askStrategyAdvisor(clean);
    setLoading(false);
    setGroundingBlocked(Boolean(res.groundingBlocked));

    if (res.success && res.answer) {
      setMessages((prev) => [
        ...prev.filter((m) => !(m.role === "user" && m.content === clean && !m._id)),
        res.question!,
        res.answer!,
      ]);
    } else {
      toast.error(res.error || "The advisor could not respond.");
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `⚠️ ${res.error || "The advisor could not respond."}`,
        },
      ]);
    }
  };

  const clear = async () => {
    if (!confirm("Clear the entire advisor conversation?")) return;
    const res = await clearAdvisorHistory();
    if (res.success) {
      setMessages([]);
      toast.success("Conversation cleared.");
    } else {
      toast.error(res.error || "Failed to clear.");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Chat */}
      <div className="lg:col-span-2 flex flex-col rounded-2xl border border-white/10 bg-neutral-950 overflow-hidden h-[70vh] min-h-[520px]">
        <div className="px-5 py-3 border-b border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-neutral-400 font-bold">
            <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
            Strategy Advisor
          </div>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={clear}
              className="inline-flex items-center gap-1.5 text-[11px] font-mono text-neutral-500 hover:text-rose-400 uppercase transition-colors"
            >
              <Trash2 className="w-3 h-3" /> Clear
            </button>
          )}
        </div>

        {groundingBlocked && (
          <div className="px-5 py-2.5 border-b border-amber-500/20 bg-amber-500/5 flex items-start gap-2 text-[11px] font-mono text-amber-200/90 leading-relaxed shrink-0">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
            <span>
              Live web search is unavailable on your current Gemini plan —
              replies are grounded in your CRM data and the model&apos;s
              knowledge only.
            </span>
          </div>
        )}

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center gap-3">
              <Sparkles className="w-8 h-8 text-neutral-500" />
              <p className="text-sm text-neutral-300 font-semibold">
                Ask your AI client-hunting strategist anything
              </p>
              <p className="text-xs font-mono text-neutral-500 max-w-sm">
                Grounded in your live pipeline and the latest market data.
              </p>
            </div>
          )}

          {messages.map((m, i) => (
            <div
              key={m._id || i}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === "user"
                    ? "bg-white text-black font-medium"
                    : "bg-white/5 border border-white/10 text-neutral-200"
                }`}
              >
                {m.content}
                {m.role === "assistant" && m.sources && m.sources.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap gap-2">
                    {m.sources.slice(0, 6).map((s, si) => (
                      <a
                        key={si}
                        href={s.uri}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-black/30 text-[10px] font-mono text-neutral-400 hover:text-emerald-400 transition-colors max-w-[220px]"
                      >
                        <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                        <span className="truncate">{s.title || s.uri}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-white/5 border border-white/10 rounded-2xl px-4 py-3 flex items-center gap-2 text-xs font-mono text-neutral-400">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                Thinking...
              </div>
            </div>
          )}
        </div>

        <div className="p-3 border-t border-white/10 shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading || !configured}
              placeholder="Ask about client hunting, pricing, outreach..."
              className="flex-1 px-4 py-2.5 bg-neutral-900 border border-white/10 rounded-xl text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-white disabled:opacity-50 font-sans"
            />
            <button
              type="submit"
              disabled={loading || !configured || !input.trim()}
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white text-black hover:bg-neutral-200 transition-all disabled:opacity-40"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Suggestions */}
      <div className="space-y-3">
        <h3 className="text-xs font-mono uppercase tracking-widest text-neutral-400 font-bold">
          Suggested Questions
        </h3>
        <div className="space-y-2">
          {SUGGESTIONS.map((s, i) => (
            <button
              key={i}
              type="button"
              onClick={() => ask(s)}
              disabled={loading || !configured}
              className="w-full text-left p-3 rounded-xl border border-white/10 bg-neutral-950 hover:border-white/25 hover:bg-white/[0.02] transition-all text-xs text-neutral-300 leading-relaxed disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
