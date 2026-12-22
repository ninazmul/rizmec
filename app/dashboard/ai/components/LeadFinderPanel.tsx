"use client";

import React, { useState } from "react";
import {
  Radar,
  Loader2,
  Sparkles,
  ExternalLink,
  Check,
  Plus,
  Globe,
  Link2,
  AlertTriangle,
} from "lucide-react";
import toast from "react-hot-toast";
import { findProspects, importProspectsToCrm } from "@/lib/actions/ai.actions";
import type { Prospect, AiSource } from "@/lib/ai/types";

const scoreColor = (score?: number) => {
  if ((score || 0) >= 80) return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
  if ((score || 0) >= 60) return "bg-amber-500/15 text-amber-300 border-amber-500/30";
  return "bg-neutral-500/15 text-neutral-300 border-neutral-500/30";
};

const DEFAULT_FORM = {
  industry: "",
  region: "",
  companySize: "",
  service: "Custom web application / platform engineering",
  keywords: "",
  count: 8,
};

export default function LeadFinderPanel({ configured }: { configured: boolean }) {
  const [form, setForm] = useState({ ...DEFAULT_FORM });
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [sources, setSources] = useState<AiSource[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [groundingBlocked, setGroundingBlocked] = useState(false);

  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.industry.trim() || !form.region.trim()) {
      toast.error("Industry and region are required.");
      return;
    }
    setLoading(true);
    setError(null);
    setProspects([]);
    setSources([]);
    setSelected(new Set());
    setGroundingBlocked(false);

    const res = await findProspects({
      industry: form.industry,
      region: form.region,
      companySize: form.companySize,
      service: form.service,
      keywords: form.keywords,
      count: Number(form.count) || 8,
    });
    setLoading(false);
    setGroundingBlocked(Boolean(res.groundingBlocked));

    if (res.success && res.prospects) {
      setProspects(res.prospects);
      setSources(res.sources || []);
      setSelected(new Set(res.prospects.map((_, i) => i)));
      toast.success(`Found ${res.prospects.length} prospects.`);
    } else {
      setError(res.error || "No prospects found.");
      toast.error(res.error || "No prospects found.");
    }
  };

  const toggle = (index: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const importSelected = async () => {
    const chosen = prospects.filter((_, i) => selected.has(i));
    if (chosen.length === 0) {
      toast.error("Select at least one prospect.");
      return;
    }
    setImporting(true);
    const res = await importProspectsToCrm(chosen);
    setImporting(false);
    if (res.success) {
      toast.success(
        `Added ${res.insertedCount} to CRM${res.skippedCount ? `, skipped ${res.skippedCount}` : ""}.`,
      );
      setProspects((prev) => prev.filter((_, i) => !selected.has(i)));
      setSelected(new Set());
    } else {
      toast.error(res.error || "Import failed.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Criteria form */}
      <form
        onSubmit={run}
        className="p-6 rounded-2xl border border-white/10 bg-neutral-950 space-y-4"
      >
        <div>
          <h3 className="text-base font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
            <Radar className="w-4 h-4 text-emerald-400" />
            Ideal Client Search
          </h3>
          <p className="text-xs text-neutral-400 font-mono mt-0.5">
            Describe who you want to reach. The AI searches the live web for real, matching companies.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
          <div className="space-y-1">
            <label className="text-neutral-400 font-mono uppercase">
              Industry / Niche *
            </label>
            <input
              type="text"
              value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
              placeholder="e.g. Fintech startups, Logistics, Healthcare SaaS"
              className="w-full px-3 py-2 bg-neutral-900 border border-white/10 rounded-lg text-white placeholder-neutral-600 focus:outline-none focus:border-white"
            />
          </div>
          <div className="space-y-1">
            <label className="text-neutral-400 font-mono uppercase">
              Region *
            </label>
            <input
              type="text"
              value={form.region}
              onChange={(e) => setForm({ ...form, region: e.target.value })}
              placeholder="e.g. United States, UAE, Western Europe"
              className="w-full px-3 py-2 bg-neutral-900 border border-white/10 rounded-lg text-white placeholder-neutral-600 focus:outline-none focus:border-white"
            />
          </div>
          <div className="space-y-1">
            <label className="text-neutral-400 font-mono uppercase">
              Company Size
            </label>
            <input
              type="text"
              value={form.companySize}
              onChange={(e) => setForm({ ...form, companySize: e.target.value })}
              placeholder="e.g. 10-200 employees / Seed-Series B"
              className="w-full px-3 py-2 bg-neutral-900 border border-white/10 rounded-lg text-white placeholder-neutral-600 focus:outline-none focus:border-white"
            />
          </div>
          <div className="space-y-1">
            <label className="text-neutral-400 font-mono uppercase">
              Service to Sell
            </label>
            <input
              type="text"
              value={form.service}
              onChange={(e) => setForm({ ...form, service: e.target.value })}
              className="w-full px-3 py-2 bg-neutral-900 border border-white/10 rounded-lg text-white placeholder-neutral-600 focus:outline-none focus:border-white"
            />
          </div>
          <div className="space-y-1">
            <label className="text-neutral-400 font-mono uppercase">
              Signals / Keywords
            </label>
            <input
              type="text"
              value={form.keywords}
              onChange={(e) => setForm({ ...form, keywords: e.target.value })}
              placeholder="e.g. expanding, hiring engineers, outdated website"
              className="w-full px-3 py-2 bg-neutral-900 border border-white/10 rounded-lg text-white placeholder-neutral-600 focus:outline-none focus:border-white"
            />
          </div>
          <div className="space-y-1">
            <label className="text-neutral-400 font-mono uppercase">
              How many
            </label>
            <input
              type="number"
              min={3}
              max={15}
              value={form.count}
              onChange={(e) => setForm({ ...form, count: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-neutral-900 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading || !configured}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-white text-black text-xs font-mono font-bold uppercase tracking-wider hover:bg-neutral-200 transition-all disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>{loading ? "Searching the web..." : "Find Prospects"}</span>
          </button>
        </div>
      </form>

      {error && !loading && (
        <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/5 text-xs font-mono text-rose-300">
          {error}
        </div>
      )}

      {groundingBlocked && !loading && (
        <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/5 text-[11px] font-mono text-amber-200/90 leading-relaxed flex items-start gap-2">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
          <span>
            Live web search is unavailable on your current Gemini plan, so these
            prospects come from the model&apos;s knowledge rather than fresh
            search results. Verify each company before contacting.
          </span>
        </div>
      )}

      {/* Results */}
      {prospects.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono uppercase tracking-widest text-neutral-400 font-bold">
              {prospects.length} Prospect{prospects.length === 1 ? "" : "s"} Found
            </h3>
            <button
              type="button"
              onClick={importSelected}
              disabled={importing || selected.size === 0}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 text-xs font-mono font-bold uppercase tracking-wider hover:bg-emerald-500/20 transition-all disabled:opacity-50"
            >
              {importing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Plus className="w-3.5 h-3.5" />
              )}
              <span>Add {selected.size} to CRM</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {prospects.map((p, i) => {
              const isSel = selected.has(i);
              return (
                <div
                  key={i}
                  onClick={() => toggle(i)}
                  className={`p-5 rounded-xl border cursor-pointer transition-all ${
                    isSel
                      ? "border-emerald-500/40 bg-emerald-500/[0.04]"
                      : "border-white/10 bg-neutral-950 hover:border-white/25"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 mt-0.5 ${
                          isSel
                            ? "bg-emerald-500 border-emerald-500"
                            : "border-white/25"
                        }`}
                      >
                        {isSel && <Check className="w-3.5 h-3.5 text-black" />}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-white text-sm">
                            {p.company}
                          </span>
                          {p.website && (
                            <a
                              href={p.website.startsWith("http") ? p.website : `https://${p.website}`}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="text-[11px] font-mono text-emerald-400 hover:underline inline-flex items-center gap-1"
                            >
                              <Globe className="w-3 h-3" />
                              website
                            </a>
                          )}
                        </div>
                        <div className="text-[11px] font-mono text-neutral-400 mt-1 flex flex-wrap gap-x-3 gap-y-1">
                          {p.industry && <span>{p.industry}</span>}
                          {p.country && <span>{p.country}</span>}
                          {p.size && <span>{p.size}</span>}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold border shrink-0 ${scoreColor(
                        p.score,
                      )}`}
                    >
                      {p.score || 0}/100
                    </span>
                  </div>

                  {(p.whyFit || p.signals) && (
                    <div className="mt-3 pl-8 space-y-2 text-xs">
                      {p.whyFit && (
                        <p className="text-neutral-300 leading-relaxed">
                          <span className="text-neutral-500 font-mono uppercase text-[10px] mr-1.5">
                            Why fit:
                          </span>
                          {p.whyFit}
                        </p>
                      )}
                      {p.signals && (
                        <p className="text-neutral-400 leading-relaxed">
                          <span className="text-neutral-500 font-mono uppercase text-[10px] mr-1.5">
                            Signals:
                          </span>
                          {p.signals}
                        </p>
                      )}
                      {(p.contactName || p.contactEmail) && (
                        <p className="text-neutral-400 font-mono text-[11px]">
                          {p.contactName && <span>{p.contactName}</span>}
                          {p.contactRole && <span> · {p.contactRole}</span>}
                          {p.contactEmail && (
                            <span className="text-emerald-400"> · {p.contactEmail}</span>
                          )}
                          {!p.contactEmail && (
                            <span className="text-neutral-500">
                              {" "}
                              · no public email (a best-effort address will be derived on import)
                            </span>
                          )}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {sources.length > 0 && (
            <div className="p-4 rounded-xl border border-white/10 bg-neutral-950 space-y-2">
              <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-neutral-400 font-bold">
                <Link2 className="w-3.5 h-3.5" />
                Sources
              </div>
              <div className="flex flex-wrap gap-2">
                {sources.slice(0, 20).map((s, i) => (
                  <a
                    key={i}
                    href={s.uri}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] font-mono text-neutral-300 hover:text-white transition-colors max-w-xs"
                  >
                    <ExternalLink className="w-3 h-3 shrink-0" />
                    <span className="truncate">{s.title || s.uri}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
