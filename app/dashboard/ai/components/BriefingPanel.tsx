"use client";

import React, { useState } from "react";
import {
  Sparkles,
  RefreshCw,
  Target,
  AlertTriangle,
  TrendingUp,
  Loader2,
  Gauge,
} from "lucide-react";
import toast from "react-hot-toast";
import { generateDailyBriefing } from "@/lib/actions/ai.actions";
import type { DailyBriefing } from "@/lib/ai/types";

const impactColor = (impact?: string) => {
  const v = (impact || "").toLowerCase();
  if (v === "high") return "bg-rose-500/15 text-rose-300 border-rose-500/30";
  if (v === "low")
    return "bg-neutral-500/15 text-neutral-300 border-neutral-500/30";
  return "bg-amber-500/15 text-amber-300 border-amber-500/30";
};

export default function BriefingPanel({ configured }: { configured: boolean }) {
  const [briefing, setBriefing] = useState<DailyBriefing | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = async () => {
    setLoading(true);
    setError(null);
    const res = await generateDailyBriefing();
    setLoading(false);
    if (res.success && res.briefing) {
      setBriefing(res.briefing);
    } else {
      setError(res.error || "Failed to generate briefing.");
      toast.error(res.error || "Failed to generate briefing.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-white font-mono uppercase tracking-wider">
            Daily Operating Briefing
          </h3>
          <p className="text-xs text-neutral-400 font-mono mt-0.5">
            Your AI Chief of Staff reads the live CRM and tells you what to do today.
          </p>
        </div>
        <button
          type="button"
          onClick={generate}
          disabled={loading || !configured}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-black text-xs font-mono font-semibold uppercase tracking-wider hover:bg-neutral-200 transition-all disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : briefing ? (
            <RefreshCw className="w-3.5 h-3.5" />
          ) : (
            <Sparkles className="w-3.5 h-3.5" />
          )}
          <span>{loading ? "Analyzing pipeline..." : briefing ? "Regenerate" : "Generate Briefing"}</span>
        </button>
      </div>

      {error && !loading && (
        <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/5 text-xs font-mono text-rose-300">
          {error}
        </div>
      )}

      {loading && !briefing && (
        <div className="p-12 rounded-2xl border border-white/10 bg-neutral-950 flex flex-col items-center justify-center gap-3 text-neutral-400">
          <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
          <p className="text-xs font-mono">
            Reading leads, pipeline and receivables...
          </p>
        </div>
      )}

      {!briefing && !loading && !error && (
        <div className="p-12 rounded-2xl border border-dashed border-white/15 bg-neutral-950 flex flex-col items-center justify-center gap-3 text-center">
          <Sparkles className="w-8 h-8 text-neutral-500" />
          <p className="text-sm text-neutral-300 font-semibold">
            No briefing generated yet
          </p>
          <p className="text-xs font-mono text-neutral-500 max-w-md">
            Generate a briefing to get today&apos;s priorities, risks and revenue
            opportunities derived from your live pipeline.
          </p>
        </div>
      )}

      {briefing && (
        <div className="space-y-6">
          {/* Headline */}
          <div className="p-6 rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/10 to-transparent space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 text-[10px] font-mono uppercase tracking-widest font-bold">
              <Target className="w-3.5 h-3.5" />
              Today&apos;s Focus
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white leading-snug">
              {briefing.headline}
            </h2>
            <p className="text-sm text-neutral-300 leading-relaxed">
              {briefing.summary}
            </p>
            {briefing.focusMetric && (
              <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs font-mono">
                <Gauge className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-neutral-400">FOCUS METRIC:</span>
                <span className="text-white font-bold">{briefing.focusMetric}</span>
              </div>
            )}
          </div>

          {/* Priorities */}
          {briefing.priorities?.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-mono uppercase tracking-widest text-neutral-400 font-bold">
                Priorities
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {briefing.priorities.map((p, i) => (
                  <div
                    key={i}
                    className="p-5 rounded-xl border border-white/10 bg-neutral-950 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-bold text-white text-sm">
                        {i + 1}. {p.title}
                      </span>
                      {p.impact && (
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold border shrink-0 ${impactColor(
                            p.impact,
                          )}`}
                        >
                          {p.impact}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-neutral-400 leading-relaxed">
                      {p.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Risks & Opportunities */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl border border-white/10 bg-neutral-950 space-y-4">
              <h4 className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-rose-300 font-bold">
                <AlertTriangle className="w-3.5 h-3.5" />
                Risks
              </h4>
              <div className="space-y-3">
                {briefing.risks?.map((r, i) => (
                  <div key={i} className="space-y-1">
                    <div className="text-sm font-semibold text-white">
                      {r.title}
                    </div>
                    <div className="text-xs text-neutral-400 leading-relaxed">
                      {r.detail}
                    </div>
                  </div>
                ))}
                {!briefing.risks?.length && (
                  <p className="text-xs text-neutral-500 font-mono">
                    No major risks flagged.
                  </p>
                )}
              </div>
            </div>

            <div className="p-6 rounded-2xl border border-white/10 bg-neutral-950 space-y-4">
              <h4 className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-emerald-300 font-bold">
                <TrendingUp className="w-3.5 h-3.5" />
                Opportunities
              </h4>
              <div className="space-y-3">
                {briefing.opportunities?.map((o, i) => (
                  <div key={i} className="space-y-1">
                    <div className="text-sm font-semibold text-white">
                      {o.title}
                    </div>
                    <div className="text-xs text-neutral-400 leading-relaxed">
                      {o.detail}
                    </div>
                  </div>
                ))}
                {!briefing.opportunities?.length && (
                  <p className="text-xs text-neutral-500 font-mono">
                    No opportunities surfaced.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
