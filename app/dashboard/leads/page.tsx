"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Users2,
  Upload,
  Download,
  Plus,
  Search,
  Filter,
  Trash2,
  Edit2,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Eye,
  Maximize2,
  Copy,
  Check,
  Mail,
  Phone,
  Sparkles,
  Send,
  X,
  MessageSquare,
} from "lucide-react";
import {
  getLeads,
  createLead,
  updateLead,
  deleteLead,
  importLeadsBatch,
  sendBulkLeadEmail,
  updateBulkLeadStatus,
} from "@/lib/actions/lead.actions";
import toast from "react-hot-toast";

const DEFAULT_LEAD_FORM = {
  name: "",
  company: "",
  email: "",
  phone: "",
  serviceInterest: "Applied AI Systems & Autonomous Agents",
  budget: "$100k - $250k",
  priority: "medium",
  status: "new",
  notes: "",
};

export default function LeadsCrmPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedLeadIds, setSelectedLeadIds] = useState<Set<string>>(new Set());
  const [bulkStatus, setBulkStatus] = useState("contacted");
  const [updatingBulkStatus, setUpdatingBulkStatus] = useState(false);
  const [isBulkEmailOpen, setIsBulkEmailOpen] = useState(false);
  const [bulkEmailSubject, setBulkEmailSubject] = useState("");
  const [bulkEmailBody, setBulkEmailBody] = useState("");
  const [sendingBulkEmail, setSendingBulkEmail] = useState(false);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [leadForm, setLeadForm] = useState({ ...DEFAULT_LEAD_FORM });
  const [savingLead, setSavingLead] = useState(false);

  const [isImportOpen, setIsImportOpen] = useState(false);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [importPreview, setImportPreview] = useState<any[]>([]);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<any>(null);

  const [expandedLeadId, setExpandedLeadId] = useState<string | null>(null);
  const [viewingLead, setViewingLead] = useState<any | null>(null);
  const [copiedLeadNotesId, setCopiedLeadNotesId] = useState<string | null>(null);

  const handleCopyLeadNotes = (text: string, id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedLeadNotesId(id);
    toast.success("Lead description copied to clipboard!");
    setTimeout(() => setCopiedLeadNotesId(null), 2000);
  };

  const fetchLeads = async () => {
    setLoading(true);
    const res = await getLeads({
      search,
      status: statusFilter,
      limit: 50,
    });
    if (res.success) {
      setLeads(res.data);
      setTotal(res.total);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchLeads();
  }, [search, statusFilter]);

  const visibleLeadIds = leads.map((lead) => String(lead._id));
  const allVisibleSelected =
    visibleLeadIds.length > 0 &&
    visibleLeadIds.every((id) => selectedLeadIds.has(id));

  const toggleLeadSelection = (id: string) => {
    const nextSelection = new Set(selectedLeadIds);
    if (nextSelection.has(id)) {
      nextSelection.delete(id);
    } else if (nextSelection.size < 50) {
      nextSelection.add(id);
    } else {
      toast.error("You can email up to 50 leads at a time.");
      return;
    }
    setSelectedLeadIds(nextSelection);
  };

  const toggleVisibleLeadSelection = () => {
    const nextSelection = new Set(selectedLeadIds);
    if (allVisibleSelected) {
      visibleLeadIds.forEach((id) => nextSelection.delete(id));
    } else {
      const toAdd = visibleLeadIds.filter((id) => !nextSelection.has(id));
      const availableSlots = 50 - nextSelection.size;
      toAdd.slice(0, availableSlots).forEach((id) => nextSelection.add(id));
      if (toAdd.length > availableSlots) {
        toast.error("You can email up to 50 leads at a time.");
      }
    }
    setSelectedLeadIds(nextSelection);
  };

  const handleBulkStatusChange = async () => {
    const selectedIds = [...selectedLeadIds];
    if (selectedIds.length === 0 || selectedIds.length > 50) {
      toast.error("Select between 1 and 50 leads to update.");
      return;
    }
    if (
      !confirm(
        `Change the status of ${selectedIds.length} selected lead${selectedIds.length === 1 ? "" : "s"} to ${bulkStatus.replace("_", " ")}?`,
      )
    ) {
      return;
    }

    setUpdatingBulkStatus(true);
    try {
      const result = await updateBulkLeadStatus(selectedIds, bulkStatus);
      if (!result.success) {
        toast.error(result.error || "Failed to update lead statuses.");
        return;
      }

      setSelectedLeadIds(new Set());
      const updatedCount = result.updatedCount ?? 0;
      const skippedCount = result.skippedCount ?? 0;
      toast.success(`Updated ${updatedCount} lead status(es).`);
      if (skippedCount > 0) {
        toast.error(`${skippedCount} selected lead(s) were not found.`);
      }
      await fetchLeads();
    } catch (error: any) {
      toast.error(error.message || "Unexpected error while updating statuses.");
    } finally {
      setUpdatingBulkStatus(false);
    }
  };

  const handleSendBulkEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const selectedIds = [...selectedLeadIds];
    if (selectedIds.length === 0 || selectedIds.length > 50) {
      toast.error("Select between 1 and 50 leads to email.");
      return;
    }
    if (
      !confirm(
        `Send this email individually to ${selectedIds.length} selected lead${selectedIds.length === 1 ? "" : "s"}? Successful sends will mark those leads as contacted.`,
      )
    ) {
      return;
    }

    setSendingBulkEmail(true);
    try {
      const result = await sendBulkLeadEmail(
        selectedIds,
        bulkEmailSubject,
        bulkEmailBody,
      );
      if (!result.success) {
        toast.error(result.error || "Failed to send email.");
        return;
      }

      setIsBulkEmailOpen(false);
      setSelectedLeadIds(new Set());
      setBulkEmailSubject("");
      setBulkEmailBody("");
      const statusUpdatedIds = new Set(result.statusUpdatedIds || []);
      if (statusUpdatedIds.size > 0) {
        setLeads((prev) =>
          prev.map((lead) =>
            statusUpdatedIds.has(String(lead._id))
              ? { ...lead, status: "contacted" }
              : lead,
          ),
        );
      }
      const sentCount = result.sentCount ?? 0;
      const failedCount = result.failedCount ?? 0;
      const skippedCount = result.skippedCount ?? 0;
      if (sentCount > 0) {
        toast.success(`Email sent to ${sentCount} lead(s).`);
      }
      if (failedCount > 0) {
        toast.error(`Failed to send to ${failedCount} lead(s).`);
      }
      if (skippedCount > 0) {
        toast.error(`${skippedCount} lead(s) were skipped (missing or unsubscribed).`);
      }
      if (result.statusUpdateError) {
        toast.error(result.statusUpdateError);
      } else if ((result.statusUpdatedCount ?? 0) > 0) {
        toast.success(`Marked ${result.statusUpdatedCount} lead(s) as contacted.`);
      }
      await fetchLeads();
    } catch (error: any) {
      toast.error(error.message || "Unexpected error while sending email.");
    } finally {
      setSendingBulkEmail(false);
    }
  };

  const openCreate = () => {
    setEditingId(null);
    setLeadForm({ ...DEFAULT_LEAD_FORM });
    setIsFormOpen(true);
  };

  const openEdit = (lead: any) => {
    setEditingId(lead._id);
    setLeadForm({
      name: lead.name || "",
      company: lead.company || "",
      email: lead.email || "",
      phone: lead.phone || "",
      serviceInterest:
        lead.serviceInterest || DEFAULT_LEAD_FORM.serviceInterest,
      budget: lead.budget || DEFAULT_LEAD_FORM.budget,
      priority: lead.priority || "medium",
      status: lead.status || "new",
      notes: lead.notes || "",
    });
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setLeadForm({ ...DEFAULT_LEAD_FORM });
  };

  const handleSubmitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingLead(true);
    const res = editingId
      ? await updateLead(
          editingId,
          leadForm as any,
          editingId ? "Lead details updated." : undefined,
        )
      : await createLead(leadForm as any);
    setSavingLead(false);

    if (res.success) {
      toast.success(editingId ? "Lead updated." : "Lead added.");
      closeForm();
      fetchLeads();
    } else {
      toast.error(res.error || "Failed to save lead.");
    }
  };

  const handleStatusChange = async (leadId: string, newStatus: string) => {
    const res = await updateLead(
      leadId,
      { status: newStatus as any },
      `Status updated to ${newStatus}`,
    );
    if (res.success) {
      toast.success("Lead status updated.");
      fetchLeads();
    } else {
      toast.error(res.error || "Failed to update status.");
    }
  };

  const handleDeleteLead = async (leadId: string) => {
    if (confirm("Are you sure you want to delete this lead?")) {
      const res = await deleteLead(leadId);
      if (res.success) toast.success("Lead deleted.");
      fetchLeads();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvFile(file);

    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      const lines = text.split("\n").filter((l) => l.trim().length > 0);
      if (lines.length < 2) return;

      const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
      const parsed: any[] = [];

      for (let i = 1; i < lines.length; i++) {
        const row = lines[i].split(",").map((col) => col.trim());
        const lead: any = {};
        headers.forEach((h, index) => {
          lead[h] = row[index] || "";
        });
        if (lead.name && lead.email) {
          parsed.push({
            name: lead.name,
            company: lead.company || "",
            email: lead.email,
            phone: lead.phone || "",
            source: "import",
            serviceInterest:
              lead.service || lead.serviceinterest || "Digital Engineering",
            budget: lead.budget || "Enterprise",
            priority: lead.priority || "medium",
          });
        }
      }
      setImportPreview(parsed);
    };
    reader.readAsText(file);
  };

  const handleDownloadTemplate = () => {
    const headers = [
      "name",
      "email",
      "company",
      "phone",
      "service",
      "budget",
      "priority",
    ];
    const rows = [
      [
        "Jane Cooper",
        "jane.cooper@acme.com",
        "Acme Corp",
        "+1 555 0100",
        "Custom Web Application",
        "$25k - $50k",
        "high",
      ],
      [
        "Marcus Lee",
        "marcus.lee@globex.io",
        "Globex",
        "+44 20 7946 0958",
        "Workflow Automation",
        "$10k - $25k",
        "medium",
      ],
    ];
    const escape = (value: string) =>
      /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
    const csv = [headers, ...rows]
      .map((row) => row.map(escape).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "rizmec-leads-template.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Lead template downloaded.");
  };

  const executeBulkImport = async () => {
    if (importPreview.length === 0) return;
    setImporting(true);
    importLeadsBatch(importPreview).then((res) => {
      setImporting(false);
      setImportResult(res);
      if (res.success) fetchLeads();
    });
  };

  const priorityBadge = (p: string) => {
    if (p === "high") return "bg-rose-500/15 text-rose-300 border-rose-500/30";
    if (p === "low")
      return "bg-neutral-500/15 text-neutral-400 border-neutral-500/30";
    return "bg-amber-500/15 text-amber-300 border-amber-500/30";
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <span className="text-xs font-mono tracking-widest text-neutral-400 uppercase">
            CRM & PIPELINE MANAGEMENT
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-1">
            Enterprise Leads & Inquiries
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
          <Link
            href="/dashboard/contact-messages"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-white/20 text-neutral-300 hover:text-white uppercase tracking-wider hover:bg-white/5 transition-all"
          >
            <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
            <span>Contact Messages</span>
          </Link>
          <button
            onClick={() => {
              setIsImportOpen(true);
              setImportResult(null);
              setImportPreview([]);
              setCsvFile(null);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-white/20 text-white uppercase tracking-wider hover:bg-white/5 transition-all"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Bulk CSV Import</span>
          </button>
          <button
            onClick={handleDownloadTemplate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-white/20 text-neutral-300 hover:text-white uppercase tracking-wider hover:bg-white/5 transition-all"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Download Template</span>
          </button>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white text-black font-semibold uppercase tracking-wider hover:bg-neutral-200 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Lead</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl border border-white/10 bg-neutral-950">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, company, email, tag..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-neutral-900 border border-white/10 rounded-lg text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-white font-sans"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto font-mono text-xs">
          <Filter className="w-3.5 h-3.5 text-neutral-400" />
          <span className="text-neutral-400 uppercase">STATUS:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 bg-neutral-900 border border-white/10 rounded-lg text-white text-xs focus:outline-none"
          >
            <option value="all">All Statuses ({total})</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="qualified">Qualified</option>
            <option value="proposal">Proposal</option>
            <option value="negotiation">Negotiation</option>
            <option value="won">Won</option>
            <option value="lost">Lost</option>
          </select>
        </div>
      </div>

      {selectedLeadIds.size > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5">
          <span className="text-xs font-mono text-neutral-300">
            {selectedLeadIds.size} lead{selectedLeadIds.size === 1 ? "" : "s"} selected
            <span className="text-neutral-500"> (up to 50 at a time)</span>
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedLeadIds(new Set())}
              disabled={updatingBulkStatus || sendingBulkEmail}
              className="px-3 py-2 rounded-lg border border-white/10 text-neutral-300 hover:text-white text-xs font-mono uppercase"
            >
              Clear Selection
            </button>
            <select
              aria-label="New status for selected leads"
              value={bulkStatus}
              onChange={(e) => setBulkStatus(e.target.value)}
              disabled={updatingBulkStatus || sendingBulkEmail}
              className="px-3 py-2 bg-neutral-900 border border-white/10 rounded-lg text-white text-xs font-mono uppercase disabled:opacity-50"
            >
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="qualified">Qualified</option>
              <option value="proposal">Proposal</option>
              <option value="negotiation">Negotiation</option>
              <option value="won">Won</option>
              <option value="lost">Lost</option>
            </select>
            <button
              type="button"
              onClick={handleBulkStatusChange}
              disabled={updatingBulkStatus || sendingBulkEmail}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-emerald-500/30 text-emerald-300 font-semibold uppercase tracking-wider hover:bg-emerald-500/10 disabled:opacity-50 text-xs font-mono"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {updatingBulkStatus ? "Updating..." : "Apply Status"}
            </button>
            <button
              type="button"
              onClick={() => setIsBulkEmailOpen(true)}
              disabled={selectedLeadIds.size > 50 || updatingBulkStatus || sendingBulkEmail}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-black font-semibold uppercase tracking-wider hover:bg-neutral-200 disabled:opacity-50 text-xs font-mono"
            >
              <Mail className="w-3.5 h-3.5" />
              Email Selected
            </button>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-white/10 bg-neutral-950 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-neutral-400 font-mono uppercase bg-neutral-900/50">
                <th className="py-3 px-3 w-8"></th>
                <th className="py-3 px-2 w-8 text-center">
                  <input
                    type="checkbox"
                    aria-label="Select all visible leads"
                    checked={allVisibleSelected}
                    onChange={toggleVisibleLeadSelection}
                    disabled={updatingBulkStatus || sendingBulkEmail}
                    className="accent-emerald-400"
                  />
                </th>
                <th className="py-3 px-4">Lead Contact</th>
                <th className="py-3 px-4">Company / Org</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Service Interest</th>
                <th className="py-3 px-4">Budget</th>
                <th className="py-3 px-4">Pipeline Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-sans">
              {loading ? (
                <tr>
                  <td
                    colSpan={9}
                    className="py-12 text-center text-neutral-500 font-mono"
                  >
                    Loading CRM telemetry...
                  </td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="py-12 text-center text-neutral-500 font-mono"
                  >
                    No leads found matching criteria.
                  </td>
                </tr>
              ) : (
                leads.map((lead) => {
                  const isExpanded = expandedLeadId === lead._id;
                  return (
                    <React.Fragment key={lead._id}>
                      <tr
                        onClick={() => setExpandedLeadId(isExpanded ? null : lead._id)}
                        className={`cursor-pointer transition-colors ${
                          isExpanded ? "bg-white/[0.03]" : "hover:bg-white/[0.01]"
                        }`}
                      >
                        <td className="py-4 px-3 text-center">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedLeadId(isExpanded ? null : lead._id);
                            }}
                            className="p-1 rounded text-neutral-400 hover:text-white transition-colors"
                            title={isExpanded ? "Collapse description" : "Click to drop down full description"}
                          >
                            {isExpanded ? (
                              <ChevronDown className="w-4 h-4 text-emerald-400" />
                            ) : (
                              <ChevronRight className="w-4 h-4" />
                            )}
                          </button>
                        </td>
                        <td
                          className="py-4 px-2 text-center"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="checkbox"
                            aria-label={`Select ${lead.name}`}
                            checked={selectedLeadIds.has(String(lead._id))}
                            onChange={() =>
                              toggleLeadSelection(String(lead._id))
                            }
                            disabled={updatingBulkStatus || sendingBulkEmail}
                            className="accent-emerald-400"
                          />
                        </td>
                        <td className="py-4 px-4">
                          <div className="font-bold text-white">{lead.name}</div>
                          <div className="text-neutral-400 font-mono text-[11px]">
                            {lead.email}
                          </div>
                        </td>
                        <td className="py-4 px-4 text-neutral-300 font-mono">
                          {lead.company || "N/A"}
                        </td>
                        <td className="py-4 px-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold border ${priorityBadge(lead.priority)}`}
                          >
                            {lead.priority || "medium"}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-neutral-300 max-w-xs truncate">
                          {lead.serviceInterest}
                        </td>
                        <td className="py-4 px-4 font-mono font-semibold text-white">
                          {lead.budget}
                        </td>
                        <td className="py-4 px-4" onClick={(e) => e.stopPropagation()}>
                          <select
                            value={lead.status}
                            onChange={(e) =>
                              handleStatusChange(lead._id, e.target.value)
                            }
                            className={`px-2.5 py-1 rounded text-[10px] font-mono uppercase font-bold border focus:outline-none ${
                              lead.status === "new"
                                ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                                : lead.status === "won"
                                  ? "bg-blue-500/20 text-blue-400 border-blue-500/30"
                                  : "bg-white/5 text-neutral-300 border-white/10"
                            }`}
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="qualified">Qualified</option>
                            <option value="proposal">Proposal</option>
                            <option value="negotiation">Negotiation</option>
                            <option value="won">Won</option>
                            <option value="lost">Lost</option>
                          </select>
                        </td>
                        <td className="py-4 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setViewingLead(lead)}
                              className="p-1.5 rounded text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
                              title="View Full Scope & Description Modal"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEdit(lead)}
                              className="p-1.5 rounded text-neutral-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors"
                              title="Edit lead"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteLead(lead._id)}
                              className="p-1.5 rounded text-neutral-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                              title="Delete Lead"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Dropdown Expandable Row Showing Full Description */}
                      {isExpanded && (
                        <tr className="bg-neutral-900/60 border-t border-b border-white/10 animate-in fade-in duration-200">
                          <td colSpan={9} className="p-6">
                            <div className="space-y-4 max-w-4xl">
                              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                                <span className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-300 flex items-center gap-2">
                                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                                  Project Scope & Description
                                </span>
                                <div className="flex items-center gap-2">
                                  {lead.notes && (
                                    <button
                                      type="button"
                                      onClick={(e) => handleCopyLeadNotes(lead.notes, lead._id, e)}
                                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white text-[11px] font-mono transition-colors"
                                    >
                                      {copiedLeadNotesId === lead._id ? (
                                        <>
                                          <Check className="w-3 h-3 text-emerald-400" />
                                          <span className="text-emerald-400">Copied</span>
                                        </>
                                      ) : (
                                        <>
                                          <Copy className="w-3 h-3" />
                                          <span>Copy Scope</span>
                                        </>
                                      )}
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setViewingLead(lead);
                                    }}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white text-[11px] font-mono transition-colors"
                                  >
                                    <Maximize2 className="w-3 h-3" />
                                    <span>Open Modal</span>
                                  </button>
                                </div>
                              </div>

                              {lead.notes ? (
                                <div className="p-4 rounded-xl bg-black border border-white/10">
                                  <p className="text-neutral-200 text-xs sm:text-sm font-sans whitespace-pre-wrap leading-relaxed select-text">
                                    {lead.notes}
                                  </p>
                                </div>
                              ) : (
                                <p className="text-neutral-500 font-mono text-xs italic">
                                  No scope notes attached to this lead record.
                                </p>
                              )}

                              <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-neutral-400 pt-1">
                                <div className="flex items-center gap-4">
                                  {lead.phone && (
                                    <span>Phone: <strong className="text-white">{lead.phone}</strong></span>
                                  )}
                                  {lead.source && (
                                    <span>Source: <strong className="text-white uppercase">{lead.source}</strong></span>
                                  )}
                                </div>
                                <a
                                  href={`mailto:${lead.email}?subject=Regarding%20your%20inquiry%20with%20RIZMEC`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-black font-semibold uppercase tracking-wider hover:bg-neutral-200 transition-all text-[11px]"
                                >
                                  <Send className="w-3 h-3" />
                                  <span>Email Lead</span>
                                </a>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isBulkEmailOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-neutral-950 border border-white/20 rounded-2xl max-w-xl w-full p-6 sm:p-8 space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white font-mono uppercase">
                  Email Selected Leads
                </h3>
                <p className="text-xs text-neutral-400 font-mono mt-1">
                  Sending individually to {selectedLeadIds.size} selected lead(s)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsBulkEmailOpen(false)}
                disabled={sendingBulkEmail}
                className="text-neutral-400 hover:text-white disabled:opacity-50"
                aria-label="Close email composer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSendBulkEmail} className="space-y-4">
              <div className="space-y-1">
                <label
                  htmlFor="bulk-email-subject"
                  className="text-xs text-neutral-400 font-mono uppercase"
                >
                  Subject *
                </label>
                <input
                  id="bulk-email-subject"
                  type="text"
                  required
                  maxLength={200}
                  value={bulkEmailSubject}
                  onChange={(e) => setBulkEmailSubject(e.target.value)}
                  placeholder="e.g. Following up on your RIZMEC inquiry"
                  className="w-full px-3 py-2 bg-neutral-900 border border-white/10 rounded-lg text-white text-sm"
                />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="bulk-email-body"
                  className="text-xs text-neutral-400 font-mono uppercase"
                >
                  Message *
                </label>
                <textarea
                  id="bulk-email-body"
                  required
                  rows={8}
                  maxLength={10_000}
                  value={bulkEmailBody}
                  onChange={(e) => setBulkEmailBody(e.target.value)}
                  placeholder="Write your message..."
                  className="w-full px-3 py-2 bg-neutral-900 border border-white/10 rounded-lg text-white text-sm"
                />
                <p className="text-[10px] text-neutral-500 font-mono">
                  Personalization available: {"{{name}}"} and {"{{company}}"}.
                  Unsubscribed leads will be skipped. Successful sends mark leads as contacted.
                </p>
              </div>
              <div className="flex justify-end gap-3 border-t border-white/10 pt-4 font-mono text-xs">
                <button
                  type="button"
                  onClick={() => setIsBulkEmailOpen(false)}
                  disabled={sendingBulkEmail}
                  className="px-4 py-2 rounded-lg border border-white/10 text-neutral-400 hover:text-white disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingBulkEmail || selectedLeadIds.size === 0}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-white text-black font-bold uppercase disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  {sendingBulkEmail ? "Sending..." : "Send Email"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-neutral-950 border border-white/20 rounded-2xl max-w-lg w-full p-6 sm:p-8 space-y-6 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <h3 className="text-lg font-bold text-white font-mono uppercase">
                {editingId ? "Edit Lead Record" : "Add Lead to CRM"}
              </h3>
              <button
                onClick={closeForm}
                className="text-neutral-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleSubmitLead}
              className="space-y-4 font-sans text-xs"
            >
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-neutral-400 font-mono uppercase">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={leadForm.name}
                    onChange={(e) =>
                      setLeadForm({ ...leadForm, name: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-neutral-900 border border-white/10 rounded-lg text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-neutral-400 font-mono uppercase">
                    Company
                  </label>
                  <input
                    type="text"
                    value={leadForm.company}
                    onChange={(e) =>
                      setLeadForm({ ...leadForm, company: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-neutral-900 border border-white/10 rounded-lg text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-neutral-400 font-mono uppercase">
                    Corporate Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={leadForm.email}
                    onChange={(e) =>
                      setLeadForm({ ...leadForm, email: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-neutral-900 border border-white/10 rounded-lg text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-neutral-400 font-mono uppercase">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={leadForm.phone}
                    onChange={(e) =>
                      setLeadForm({ ...leadForm, phone: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-neutral-900 border border-white/10 rounded-lg text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-neutral-400 font-mono uppercase">
                    Service Interest
                  </label>
                  <input
                    type="text"
                    value={leadForm.serviceInterest}
                    onChange={(e) =>
                      setLeadForm({
                        ...leadForm,
                        serviceInterest: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 bg-neutral-900 border border-white/10 rounded-lg text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-neutral-400 font-mono uppercase">
                    Budget
                  </label>
                  <input
                    type="text"
                    value={leadForm.budget}
                    onChange={(e) =>
                      setLeadForm({ ...leadForm, budget: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-neutral-900 border border-white/10 rounded-lg text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-neutral-400 font-mono uppercase">
                    Priority
                  </label>
                  <select
                    value={leadForm.priority}
                    onChange={(e) =>
                      setLeadForm({ ...leadForm, priority: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-neutral-900 border border-white/10 rounded-lg text-white"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-neutral-400 font-mono uppercase">
                    Pipeline Status
                  </label>
                  <select
                    value={leadForm.status}
                    onChange={(e) =>
                      setLeadForm({ ...leadForm, status: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-neutral-900 border border-white/10 rounded-lg text-white"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="qualified">Qualified</option>
                    <option value="proposal">Proposal</option>
                    <option value="negotiation">Negotiation</option>
                    <option value="won">Won</option>
                    <option value="lost">Lost</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-neutral-400 font-mono uppercase">
                  Notes
                </label>
                <textarea
                  rows={3}
                  value={leadForm.notes}
                  onChange={(e) =>
                    setLeadForm({ ...leadForm, notes: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-neutral-900 border border-white/10 rounded-lg text-white"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-white/10 font-mono">
                <button
                  type="button"
                  onClick={closeForm}
                  className="px-4 py-2 rounded-lg border border-white/10 text-neutral-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingLead}
                  className="px-5 py-2 rounded-lg bg-white text-black font-bold uppercase disabled:opacity-50"
                >
                  {savingLead
                    ? "Saving..."
                    : editingId
                      ? "Update Lead"
                      : "Save Lead"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isImportOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-neutral-950 border border-white/20 rounded-2xl max-w-xl w-full p-6 sm:p-8 space-y-6 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white font-mono uppercase">
                  Bulk CSV Lead Import
                </h3>
                <p className="text-xs text-neutral-400">
                  Import thousands of leads with duplicate detection and batch
                  processing.
                </p>
              </div>
              <button
                onClick={() => setIsImportOpen(false)}
                className="text-neutral-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {importResult ? (
              <div className="p-6 rounded-xl border border-white/10 bg-neutral-900 space-y-4 font-mono text-xs">
                <div className="flex items-center gap-2 text-emerald-400 font-bold">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>IMPORT BATCH COMPLETED</span>
                </div>
                <div className="space-y-1 text-neutral-300">
                  <div>Batch ID: {importResult.batchId}</div>
                  <div className="text-emerald-400">
                    Successfully Inserted: {importResult.insertedCount} leads
                  </div>
                  <div className="text-amber-400">
                    Skipped Duplicates: {importResult.skippedCount}
                  </div>
                </div>
                <button
                  onClick={() => setIsImportOpen(false)}
                  className="w-full py-2.5 rounded-lg bg-white text-black font-bold uppercase"
                >
                  Close & View Pipeline
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="border-2 border-dashed border-white/20 rounded-xl p-8 text-center space-y-3">
                  <Upload className="w-8 h-8 text-neutral-400 mx-auto" />
                  <div className="text-xs font-mono text-neutral-300">
                    Upload a CSV file containing columns: <br />
                    <span className="text-white font-bold">
                      name, email, company, phone, service, budget, priority
                    </span>
                  </div>
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className="text-xs font-mono text-neutral-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-white file:text-black hover:file:bg-neutral-200"
                  />
                  <button
                    type="button"
                    onClick={handleDownloadTemplate}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/20 text-neutral-300 hover:text-white hover:bg-white/5 transition-all font-mono text-[11px] uppercase tracking-wider"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Download CSV Template</span>
                  </button>
                </div>

                {importPreview.length > 0 && (
                  <div className="p-4 rounded-xl border border-white/10 bg-neutral-900 space-y-2 text-xs font-mono">
                    <div className="flex justify-between text-neutral-300">
                      <span>Parsed Valid Records:</span>
                      <strong className="text-white">
                        {importPreview.length} leads
                      </strong>
                    </div>
                    <p className="text-[11px] text-neutral-400">
                      Duplicate email addresses will be skipped automatically
                      during batch execution.
                    </p>
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-4 border-t border-white/10 font-mono text-xs">
                  <button
                    type="button"
                    onClick={() => setIsImportOpen(false)}
                    className="px-4 py-2 rounded-lg border border-white/10 text-neutral-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={executeBulkImport}
                    disabled={importing || importPreview.length === 0}
                    className="px-6 py-2 rounded-lg bg-white text-black font-bold uppercase disabled:opacity-50"
                  >
                    {importing
                      ? "Processing Batch..."
                      : `Execute Import (${importPreview.length})`}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {viewingLead && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
          onClick={() => setViewingLead(null)}
        >
          <div
            className="bg-neutral-950 border border-white/20 rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6 my-8 max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between border-b border-white/10 pb-4">
              <div>
                <span className="text-[10px] font-mono tracking-widest text-emerald-400 uppercase font-semibold">
                  // LEAD SCOPE & DOSSIER
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-white mt-1">
                  {viewingLead.name}
                </h3>
                {viewingLead.company && (
                  <p className="text-xs font-mono text-neutral-400 mt-0.5">
                    {viewingLead.company}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setViewingLead(null)}
                className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Metadata Chips */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
              <div className="p-3 rounded-xl bg-neutral-900 border border-white/10">
                <span className="text-neutral-500 text-[10px] uppercase block">Email</span>
                <a
                  href={`mailto:${viewingLead.email}`}
                  className="text-white hover:text-emerald-400 transition-colors font-medium truncate block"
                >
                  {viewingLead.email}
                </a>
              </div>
              <div className="p-3 rounded-xl bg-neutral-900 border border-white/10">
                <span className="text-neutral-500 text-[10px] uppercase block">Phone</span>
                <span className="text-white block truncate">
                  {viewingLead.phone || "Not provided"}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-neutral-900 border border-white/10">
                <span className="text-neutral-500 text-[10px] uppercase block">Budget</span>
                <span className="text-emerald-400 font-bold block truncate">
                  {viewingLead.budget || "Not specified"}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-neutral-900 border border-white/10">
                <span className="text-neutral-500 text-[10px] uppercase block">Priority</span>
                <span className="text-white uppercase font-bold block truncate">
                  {viewingLead.priority || "Medium"}
                </span>
              </div>
            </div>

            {/* Service & Pipeline Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-3 rounded-xl bg-neutral-900/50 border border-white/10 flex items-center justify-between">
                <span className="text-neutral-400 uppercase">Service:</span>
                <span className="text-white font-semibold truncate ml-2">
                  {viewingLead.serviceInterest || "General Inquiry"}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-neutral-900/50 border border-white/10 flex items-center justify-between">
                <span className="text-neutral-400 uppercase">Pipeline Status:</span>
                <span className="text-emerald-400 font-bold uppercase">
                  {viewingLead.status || "New"}
                </span>
              </div>
            </div>

            {/* Scope / Notes Box */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-mono uppercase tracking-wider text-neutral-300 font-semibold flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  Full Description & Scope Notes
                </label>
                {viewingLead.notes && (
                  <button
                    type="button"
                    onClick={(e) => handleCopyLeadNotes(viewingLead.notes, "modal-lead", e)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white text-xs font-mono transition-colors"
                  >
                    {copiedLeadNotesId === "modal-lead" ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied to Clipboard</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Scope</span>
                      </>
                    )}
                  </button>
                )}
              </div>
              <div className="p-5 rounded-xl bg-black border border-white/15 max-h-72 overflow-y-auto">
                <p className="text-neutral-200 text-sm whitespace-pre-wrap leading-relaxed select-text font-sans">
                  {viewingLead.notes || "No scope notes attached to this lead."}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => setViewingLead(null)}
                className="px-4 py-2 rounded-lg border border-white/20 text-xs font-mono text-neutral-300 hover:text-white uppercase tracking-wider transition-all"
              >
                Close
              </button>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const l = viewingLead;
                    setViewingLead(null);
                    openEdit(l);
                  }}
                  className="px-4 py-2 rounded-lg border border-white/20 text-xs font-mono text-white hover:bg-white/10 uppercase tracking-wider transition-all"
                >
                  Edit Lead
                </button>
                <a
                  href={`mailto:${viewingLead.email}?subject=Regarding%20your%20inquiry%20with%20RIZMEC`}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-white text-black font-semibold text-xs font-mono uppercase tracking-wider hover:bg-neutral-200 transition-all shadow-md"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Email Lead</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
