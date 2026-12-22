export const dynamic = "force-dynamic";
export const maxDuration = 60;

import React from "react";
import { redirect } from "next/navigation";
import { requireDashboardAccess } from "@/lib/auth/rbac";
import { hasPermission } from "@/lib/auth/rbac-rules";
import { getLeads } from "@/lib/actions/lead.actions";
import {
  getAiStatus,
  getOutreachQueue,
  getAdvisorHistory,
} from "@/lib/actions/ai.actions";
import AiCopilotClient from "./AiCopilotClient";

export default async function AiCopilotPage() {
  const access = await requireDashboardAccess("/sign-in");

  // AI Copilot is restricted to roles with explicit AI access (admin / super admin).
  if (!hasPermission(access, "ai", "read")) {
    redirect("/dashboard/profile");
  }

  const [status, outreach, history, leadsRes] = await Promise.all([
    getAiStatus(),
    getOutreachQueue(),
    getAdvisorHistory(),
    getLeads({ limit: 60 }),
  ]);

  return (
    <AiCopilotClient
      status={status}
      initialOutreach={outreach.data}
      initialHistory={history.data}
      leads={leadsRes.success ? leadsRes.data : []}
    />
  );
}
