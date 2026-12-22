"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Bot,
  X,
  Send,
  Loader2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import {
  askDashboardAssistant,
  clearAssistantHistory,
  getAssistantHistory,
} from "@/lib/actions/assistant.actions";
import type { AssistantMessage } from "@/lib/ai/assistant/types";

const SUGGESTIONS = [
  "Add a lead for Acme Corp, contact Sam, email sam@acme.com",
  "Show my 5 most recent leads",
  "Create an invoice for Globex for 2500 USD due in 14 days",
  "Draft cold outreach for my newest 3 leads",
  "Generate today's business briefing",
  "Open the invoices page",
];

export default function AssistantToggle() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading, open]);

  // Load persisted conversation the first time the panel is opened.
  useEffect(() => {
    if (!open || historyLoaded) return;
    setHistoryLoaded(true);
    getAssistantHistory().then((res) => {
      if (res.success) setMessages(res.data);
    });
  }, [open, historyLoaded]);

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const send = async (raw: string) => {
    const clean = raw.trim();
    if (!clean || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: clean }]);
    setLoading(true);

    const res = await askDashboardAssistant(clean);
    setLoading(false);

    if (res.success && res.reply) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.reply!, actions: res.actions },
      ]);
      if (res.navigateTo) {
        router.push(res.navigateTo);
        router.refresh();
      }
    } else {
      const error = res.error || "The assistant could not complete that.";
      toast.error(error);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `⚠️ ${error}`, actions: [] },
      ]);
    }
  };

  const clear = async () => {
    if (!confirm("Clear the assistant conversation?")) return;
    const res = await clearAssistantHistory();
    if (res.success) {
      setMessages([]);
      toast.success("Conversation cleared.");
    } else {
      toast.error(res.error || "Failed to clear.");
    }
  };

  return (
    <>
      {/* Floating toggle button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close AI assistant" : "Open AI assistant"}
        className="fixed bottom-6 right-6 z-50 inline-flex items-center justify-center w-14 h-14 rounded-full bg-white text-black shadow-2xl shadow-black/50 hover:scale-105 active:scale-95 transition-transform"
      >
        {open ? <X className="w-6 h-6" /> : <Bot className="w-6 h-6" />}
        {!open && (
          <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-black" />
        )}
      </button>

      {/* Chat panel */}
      {open && (
        <div className="fixed z-50 right-6 bottom-24 w-[380px] max-w-[calc(100vw-1.5rem)] h-[560px] max-h-[calc(100vh-7rem)] flex flex-col rounded-2xl border border-white/10 bg-neutral-950 shadow-2xl shadow-black/60 overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between shrink-0 bg-neutral-900/60">
            <div className="flex items-center gap-2">
              <Bot className="w-4 h-4 text-emerald-400" />
              <div>
                <div className="text-xs font-mono uppercase tracking-widest text-neutral-200 font-bold">
                  RIZMEC Assistant
                </div>
                <div className="text-[10px] font-mono text-neutral-500">
                  Autonomous · full dashboard access
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={clear}
                  title="Clear conversation"
                  className="p-1.5 rounded-lg text-neutral-500 hover:text-rose-400 hover:bg-white/5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Close"
                className="p-1.5 rounded-lg text-neutral-500 hover:text-white hover:bg-white/5 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <div className="space-y-4">
                <div className="flex flex-col items-center text-center gap-2 pt-6">
                  <Sparkles className="w-7 h-7 text-neutral-500" />
                  <p className="text-sm text-neutral-200 font-semibold">
                    Give me an instruction, I&apos;ll run it.
                  </p>
                  <p className="text-xs font-mono text-neutral-500 max-w-[16rem]">
                    Create, update, delete, research, invoice, email — straight
                    from chat.
                  </p>
                </div>
                <div className="space-y-2">
                  {SUGGESTIONS.map((s, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => send(s)}
                      disabled={loading}
                      className="w-full text-left p-2.5 rounded-xl border border-white/10 bg-neutral-900/50 hover:border-white/25 hover:bg-white/[0.03] transition-all text-xs text-neutral-300 leading-relaxed disabled:opacity-50"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m, i) => (
              <div
                key={m._id || i}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === "user"
                      ? "bg-white text-black font-medium"
                      : "bg-white/5 border border-white/10 text-neutral-200"
                  }`}
                >
                  {m.content}

                  {m.role === "assistant" &&
                    m.actions &&
                    m.actions.length > 0 && (
                      <div className="mt-2.5 pt-2.5 border-t border-white/10 space-y-1">
                        {m.actions.map((a, ai) => (
                          <div
                            key={ai}
                            className="flex items-start gap-1.5 text-[11px] font-mono text-neutral-400"
                          >
                            {a.ok ? (
                              <CheckCircle2 className="w-3 h-3 text-emerald-400 mt-0.5 shrink-0" />
                            ) : (
                              <AlertCircle className="w-3 h-3 text-rose-400 mt-0.5 shrink-0" />
                            )}
                            <span className="break-words">{a.summary}</span>
                          </div>
                        ))}
                      </div>
                    )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-white/5 border border-white/10 rounded-2xl px-3.5 py-2.5 flex items-center gap-2 text-xs font-mono text-neutral-400">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                  Working...
                </div>
              </div>
            )}
          </div>

          {/* Composer */}
          <div className="p-3 border-t border-white/10 shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
                placeholder="Tell the assistant what to do..."
                className="flex-1 px-3.5 py-2.5 bg-neutral-900 border border-white/10 rounded-xl text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-white disabled:opacity-50 font-sans"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white text-black hover:bg-neutral-200 transition-all disabled:opacity-40 shrink-0"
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
      )}
    </>
  );
}
