"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Radar,
  Send,
  MessageSquare,
  AlertTriangle,
  Cpu,
} from "lucide-react";
import type {
  AiStatus,
  AdvisorMessage,
  OutreachDraft,
} from "@/lib/ai/types";
import BriefingPanel from "./components/BriefingPanel";
import LeadFinderPanel from "./components/LeadFinderPanel";
import OutreachPanel from "./components/OutreachPanel";
import AdvisorPanel from "./components/AdvisorPanel";

type TabKey = "briefing" | "leads" | "outreach" | "advisor";

const TABS: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "briefing", label: "Project Manager", icon: Sparkles },
  { key: "leads", label: "Lead Finder", icon: Radar },
  { key: "outreach", label: "Outreach", icon: Send },
  { key: "advisor", label: "Strategy Advisor", icon: MessageSquare },
];

interface AiCopilotClientProps {
  status: AiStatus;
  initialOutreach: OutreachDraft[];
  initialHistory: AdvisorMessage[];
  leads: any[];
}

export default function AiCopilotClient({
  status,
  initialOutreach,
  initialHistory,
  leads,
}: AiCopilotClientProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("briefing");

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <span className="text-xs font-mono tracking-widest text-neutral-400 uppercase">
            AI COPILOT // AUTONOMOUS OPERATIONS
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-1">
            AI Project Manager &amp; Growth Engine
          </h1>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border ${
              status.configured
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                : "border-amber-500/30 bg-amber-500/10 text-amber-300"
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>{status.configured ? status.model : "NOT CONFIGURED"}</span>
          </span>
        </div>
      </div>

      {/* Config warning */}
      {!status.configured && (
        <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/5 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs font-mono text-amber-200/90 leading-relaxed">
            <p className="font-bold text-amber-300 uppercase tracking-wider mb-1">
              Gemini API key missing
            </p>
            <p>
              Add <code className="text-white">GEMINI_API_KEY</code> to{" "}
              <code className="text-white">.env.local</code> and restart the dev
              server. Full walkthrough in{" "}
              <code className="text-white">docs/AI_SETUP.md</code>. The features
              below will activate automatically once configured.
            </p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border uppercase tracking-wider transition-all ${
                isActive
                  ? "bg-white text-black border-white font-bold shadow-md"
                  : "border-white/15 text-neutral-300 hover:text-white hover:bg-white/5"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Panels */}
      <div>
        {activeTab === "briefing" && <BriefingPanel configured={status.configured} />}
        {activeTab === "leads" && <LeadFinderPanel configured={status.configured} />}
        {activeTab === "outreach" && (
          <OutreachPanel
            configured={status.configured}
            initialOutreach={initialOutreach}
            leads={leads}
          />
        )}
        {activeTab === "advisor" && (
          <AdvisorPanel configured={status.configured} initialHistory={initialHistory} />
        )}
      </div>
    </div>
  );
}
