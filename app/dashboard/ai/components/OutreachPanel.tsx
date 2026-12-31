"use client";

import React, { useState, useMemo } from "react";
import {
  Send,
  Loader2,
  Sparkles,
  Trash2,
  Edit2,
  Check,
  X,
  Save,
  Mail,
  CheckSquare,
  Square,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  draftOutreachForLeads,
  getOutreachQueue,
  updateOutreachDraft,
  deleteOutreachDraft,
  approveAndSendOutreach,
} from "@/lib/actions/ai.actions";
import type { OutreachDraft } from "@/lib/ai/types";

const statusBadge = (status: string) => {
  switch (status) {
    case "sent":
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
    case "failed":
      return "bg-rose-500/15 text-rose-300 border-rose-500/30";
    case "sending":
      return "bg-amber-500/15 text-amber-300 border-amber-500/30";
    case "approved":
      return "bg-blue-500/15 text-blue-300 border-blue-500/30";
    default:
      return "bg-neutral-500/15 text-neutral-300 border-neutral-500/30";
  }
};

const LEAD_STATUSES = [
  "new",
  "contacted",
  "qualified",
  "proposal",
  "negotiation",
  "won",
  "lost",
];

interface OutreachPanelProps {
  configured: boolean;
  initialOutreach: OutreachDraft[];
  leads: any[];
}

export default function OutreachPanel({
  configured,
  initialOutreach,
  leads,
}: OutreachPanelProps) {
  const [drafts, setDrafts] = useState<OutreachDraft[]>(initialOutreach);
  const [selectedDrafts, setSelectedDrafts] = useState<Set<string>>(new Set());
  const [selectedLeads, setSelectedLeads] = useState<Set<string>>(new Set());
  const [leadSearch, setLeadSearch] = useState("");
  const [leadStatusFilter, setLeadStatusFilter] = useState("all");
  const [draftSearch, setDraftSearch] = useState("");
  const [draftStatusFilter, setDraftStatusFilter] = useState("all");
  const [tone, setTone] = useState("consultative and confident");
  const [goal, setGoal] = useState("Book a 20-minute discovery call");
  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editSubject, setEditSubject] = useState("");
  const [editBody, setEditBody] = useState("");

  const refresh = async () => {
    const res = await getOutreachQueue();
    if (res.success) setDrafts(res.data);
  };

  const filteredLeads = useMemo(() => {
    const q = leadSearch.trim().toLowerCase();
    return leads.filter((l) => {
      const matchesStatus =
        leadStatusFilter === "all" || (l.status || "new") === leadStatusFilter;
      const matchesSearch =
        !q ||
        (l.name || "").toLowerCase().includes(q) ||
        (l.company || "").toLowerCase().includes(q) ||
        (l.email || "").toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [leads, leadSearch, leadStatusFilter]);

  const filteredDrafts = useMemo(() => {
    const q = draftSearch.trim().toLowerCase();
    return drafts.filter((d) => {
      const matchesStatus =
        draftStatusFilter === "all" || d.status === draftStatusFilter;
      const matchesSearch =
        !q ||
        (d.leadName || "").toLowerCase().includes(q) ||
        (d.company || "").toLowerCase().includes(q) ||
        (d.to || "").toLowerCase().includes(q) ||
        (d.subject || "").toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [drafts, draftSearch, draftStatusFilter]);

  const filteredSelectableDraftIds = useMemo(
    () =>
      filteredDrafts
        .filter((d) => d.status !== "sent" && d.status !== "sending")
        .map((d) => d._id),
    [filteredDrafts],
  );

  const allFilteredDraftsSelected =
    filteredSelectableDraftIds.length > 0 &&
    filteredSelectableDraftIds.every((id) => selectedDrafts.has(id));

  const toggleLead = (id: string) => {
    setSelectedLeads((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const generate = async () => {
    if (selectedLeads.size === 0) {
      toast.error("Select at least one lead to draft outreach for.");
      return;
    }
    setGenerating(true);
    const res = await draftOutreachForLeads([...selectedLeads], { tone, goal });
    setGenerating(false);
    if (res.success) {
      toast.success(`Generated ${res.created} draft(s).`);
      setSelectedLeads(new Set());
      await refresh();
    } else {
      toast.error(res.error || "Failed to generate drafts.");
    }
  };

  const toggleDraft = (id: string) => {
    setSelectedDrafts((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleFilteredDrafts = () => {
    setSelectedDrafts((prev) => {
      const next = new Set(prev);
      if (allFilteredDraftsSelected) {
        filteredSelectableDraftIds.forEach((id) => next.delete(id));
      } else {
        filteredSelectableDraftIds.forEach((id) => next.add(id));
      }
      return next;
    });
  };

  const startEdit = (d: OutreachDraft) => {
    setEditingId(d._id);
    setEditSubject(d.subject);
    setEditBody(d.body);
  };

  const saveEdit = async (id: string) => {
    const res = await updateOutreachDraft(id, { subject: editSubject, body: editBody });
    if (res.success) {
      toast.success("Draft updated.");
      setEditingId(null);
      await refresh();
    } else {
      toast.error(res.error || "Failed to update draft.");
    }
  };

  const removeDraft = async (id: string) => {
    if (!confirm("Delete this draft?")) return;
    const res = await deleteOutreachDraft(id);
    if (res.success) {
      toast.success("Draft deleted.");
      setSelectedDrafts((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      await refresh();
    } else {
      toast.error(res.error || "Failed to delete draft.");
    }
  };

  const send = async () => {
    const sendable = drafts.filter(
      (d) => selectedDrafts.has(d._id) && d.status !== "sent" && d.status !== "sending",
    );
    if (sendable.length === 0) {
      toast.error("Select at least one draft to send.");
      return;
    }
    if (
      !confirm(
        `Approve and send ${sendable.length} outreach email(s) now? This will dispatch real emails via your SMTP account.`,
      )
    ) {
      return;
    }
    setSending(true);
    const res = await approveAndSendOutreach(sendable.map((d) => d._id));
    setSending(false);
    if (res.success) {
      toast.success(`Sent ${res.sent}${res.failed ? `, ${res.failed} failed` : ""}.`);
      setSelectedDrafts(new Set());
      await refresh();
    } else {
      toast.error(res.error || "Failed to send outreach.");
    }
  };

  const sendableSelected = drafts.filter(
    (d) => selectedDrafts.has(d._id) && d.status !== "sent" && d.status !== "sending",
  ).length;

  return (
    <div className="space-y-8">
      {/* Composer */}
      <div className="p-6 rounded-2xl border border-white/10 bg-neutral-950 space-y-4">
        <div>
          <h3 className="text-base font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            Compose Outreach
          </h3>
          <p className="text-xs text-neutral-400 font-mono mt-0.5">
            Pick leads, set the angle, and the AI writes a personalised email for each.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
          <div className="space-y-1">
            <label className="text-neutral-400 font-mono uppercase">Tone</label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full px-3 py-2 bg-neutral-900 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white"
            >
              <option value="consultative and confident">Consultative &amp; Confident</option>
              <option value="warm and friendly">Warm &amp; Friendly</option>
              <option value="direct and concise">Direct &amp; Concise</option>
              <option value="technical and precise">Technical &amp; Precise</option>
              <option value="executive and formal">Executive &amp; Formal</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-neutral-400 font-mono uppercase">Primary Goal</label>
            <input
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full px-3 py-2 bg-neutral-900 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white"
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-neutral-400 font-mono uppercase text-xs">
              Select Leads ({selectedLeads.size} selected)
            </label>
            <div className="flex items-center gap-2">
              <select
                value={leadStatusFilter}
                onChange={(e) => setLeadStatusFilter(e.target.value)}
                className="px-3 py-1.5 bg-neutral-900 border border-white/10 rounded-lg text-[11px] text-white focus:outline-none focus:border-white font-mono"
                aria-label="Filter leads by status"
              >
                <option value="all">All statuses</option>
                {LEAD_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={leadSearch}
                onChange={(e) => setLeadSearch(e.target.value)}
                placeholder="Filter leads..."
                className="px-3 py-1.5 bg-neutral-900 border border-white/10 rounded-lg text-[11px] text-white placeholder-neutral-600 focus:outline-none focus:border-white font-sans"
              />
              <button
                type="button"
                onClick={() =>
                  setSelectedLeads((prev) => {
                    const filteredIds = filteredLeads.map((l) => l._id);
                    const allSelected =
                      filteredIds.length > 0 &&
                      filteredIds.every((id) => prev.has(id));
                    const next = new Set(prev);
                    filteredIds.forEach((id) => {
                      if (allSelected) next.delete(id);
                      else next.add(id);
                    });
                    return next;
                  })
                }
                className="text-[11px] font-mono text-neutral-400 hover:text-white uppercase"
              >
                {filteredLeads.length > 0 &&
                filteredLeads.every((l) => selectedLeads.has(l._id))
                  ? "Clear"
                  : "All"}
              </button>
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto rounded-xl border border-white/10 divide-y divide-white/5">
            {filteredLeads.length === 0 ? (
              <div className="p-6 text-center text-xs font-mono text-neutral-500">
                No leads match. Import leads via CRM or the Lead Finder.
              </div>
            ) : (
              filteredLeads.map((l) => {
                const isSel = selectedLeads.has(l._id);
                return (
                  <button
                    key={l._id}
                    type="button"
                    onClick={() => toggleLead(l._id)}
                    className={`w-full text-left px-4 py-2.5 flex items-center gap-3 transition-colors ${
                      isSel ? "bg-emerald-500/5" : "hover:bg-white/[0.02]"
                    }`}
                  >
                    {isSel ? (
                      <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-neutral-500 shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-white truncate">
                        {l.name}
                        {l.company ? (
                          <span className="text-neutral-400 font-normal">
                            {" "}
                            · {l.company}
                          </span>
                        ) : null}
                      </div>
                      <div className="text-[10px] font-mono text-neutral-500 truncate">
                        {l.email}
                      </div>
                    </div>
                    <span className="text-[10px] font-mono uppercase text-neutral-500 shrink-0">
                      {l.status}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={generate}
            disabled={generating || !configured || selectedLeads.size === 0}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-white text-black text-xs font-mono font-bold uppercase tracking-wider hover:bg-neutral-200 transition-all disabled:opacity-50"
          >
            {generating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>
              {generating ? "Writing emails..." : `Generate ${selectedLeads.size || ""} Draft(s)`}
            </span>
          </button>
        </div>
      </div>

      {/* Queue */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white font-mono uppercase tracking-wider">
              Outreach Queue
            </h3>
            <p className="text-xs text-neutral-400 font-mono mt-0.5">
              Review, edit, then approve &amp; send. {drafts.length} total record(s).
            </p>
          </div>
          <button
            type="button"
            onClick={send}
            disabled={sending || sendableSelected === 0}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 text-xs font-mono font-bold uppercase tracking-wider hover:bg-emerald-500/20 transition-all disabled:opacity-50"
          >
            {sending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            <span>Approve &amp; Send ({sendableSelected})</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <select
            value={draftStatusFilter}
            onChange={(e) => setDraftStatusFilter(e.target.value)}
            className="px-3 py-2 bg-neutral-900 border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-white font-mono"
            aria-label="Filter outreach by status"
          >
            <option value="all">All statuses</option>
            <option value="draft">Draft</option>
            <option value="approved">Approved</option>
            <option value="sending">Sending</option>
            <option value="sent">Sent</option>
            <option value="failed">Failed</option>
          </select>
          <input
            type="text"
            value={draftSearch}
            onChange={(e) => setDraftSearch(e.target.value)}
            placeholder="Filter outreach..."
            className="flex-1 px-3 py-2 bg-neutral-900 border border-white/10 rounded-lg text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-white font-sans"
          />
          <button
            type="button"
            onClick={toggleFilteredDrafts}
            disabled={filteredSelectableDraftIds.length === 0}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-white/10 text-[11px] font-mono text-neutral-300 hover:text-white hover:bg-white/5 disabled:opacity-40"
          >
            {allFilteredDraftsSelected ? (
              <CheckSquare className="w-3.5 h-3.5" />
            ) : (
              <Square className="w-3.5 h-3.5" />
            )}
            {allFilteredDraftsSelected ? "Clear filtered" : "Select filtered"}
          </button>
        </div>

        {filteredDrafts.length === 0 ? (
          <div className="p-12 rounded-2xl border border-dashed border-white/15 bg-neutral-950 flex flex-col items-center justify-center gap-3 text-center">
            <Mail className="w-8 h-8 text-neutral-500" />
            <p className="text-sm text-neutral-300 font-semibold">
              {drafts.length === 0 ? "No outreach drafts yet" : "No outreach matches"}
            </p>
            <p className="text-xs font-mono text-neutral-500 max-w-md">
              {drafts.length === 0
                ? "Select leads above and generate drafts. Nothing is sent until you approve it."
                : "Try a different status or search term."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredDrafts.map((d) => {
              const isSel = selectedDrafts.has(d._id);
              const canSelect = d.status !== "sent" && d.status !== "sending";
              const isEditing = editingId === d._id;
              return (
                <div
                  key={d._id}
                  className={`p-5 rounded-xl border transition-all ${
                    isSel
                      ? "border-emerald-500/40 bg-emerald-500/[0.03]"
                      : "border-white/10 bg-neutral-950"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      disabled={!canSelect}
                      onClick={() => toggleDraft(d._id)}
                      className="mt-0.5 shrink-0 disabled:opacity-30"
                    >
                      {isSel ? (
                        <CheckSquare className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Square className="w-4 h-4 text-neutral-500" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-center justify-between gap-3 flex-wrap">
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-white truncate">
                            {d.leadName}
                            {d.company ? (
                              <span className="text-neutral-400 font-normal">
                                {" "}
                                · {d.company}
                              </span>
                            ) : null}
                          </div>
                          <div className="text-[11px] font-mono text-neutral-500 truncate">
                            to: {d.to}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold border ${statusBadge(
                              d.status,
                            )}`}
                          >
                            {d.status}
                          </span>
                          {canSelect && !isEditing && (
                            <button
                              type="button"
                              onClick={() => startEdit(d)}
                              className="p-1.5 rounded text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
                              title="Edit"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => removeDraft(d._id)}
                            disabled={d.status === "sending"}
                            className="p-1.5 rounded text-neutral-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors disabled:opacity-30"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {isEditing ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={editSubject}
                            onChange={(e) => setEditSubject(e.target.value)}
                            className="w-full px-3 py-2 bg-neutral-900 border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-white font-sans"
                          />
                          <textarea
                            rows={6}
                            value={editBody}
                            onChange={(e) => setEditBody(e.target.value)}
                            className="w-full px-3 py-2 bg-neutral-900 border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-white font-sans"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-white/10 text-[11px] font-mono text-neutral-400 hover:text-white"
                            >
                              <X className="w-3 h-3" /> Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => saveEdit(d._id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white text-black text-[11px] font-mono font-bold uppercase"
                            >
                              <Save className="w-3 h-3" /> Save
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <div className="text-xs font-semibold text-neutral-200">
                            <span className="text-neutral-500 font-mono uppercase text-[10px] mr-1.5">
                              Subject:
                            </span>
                            {d.subject}
                          </div>
                          <p className="text-xs text-neutral-400 whitespace-pre-wrap leading-relaxed">
                            {d.body}
                          </p>
                          {d.status === "failed" && d.error && (
                            <p className="text-[11px] font-mono text-rose-400">
                              Error: {d.error}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
