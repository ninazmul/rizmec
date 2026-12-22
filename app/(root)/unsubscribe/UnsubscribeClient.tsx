"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Loader2, MailX, CheckCircle2, AlertTriangle, Home } from "lucide-react";
import { unsubscribeOutreachEmail } from "@/lib/actions/ai.actions";

type Status = "idle" | "loading" | "done" | "error";

export default function UnsubscribeClient({ email }: { email: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const confirm = async () => {
    setStatus("loading");
    setError("");
    const res = await unsubscribeOutreachEmail(email);
    if (res.success) {
      setStatus("done");
    } else {
      setError(res.error || "Something went wrong. Please try again.");
      setStatus("error");
    }
  };

  return (
    <div className="pt-36 pb-28 max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="p-8 sm:p-10 rounded-2xl border border-white/10 bg-neutral-950 space-y-6">
        <div className="space-y-3">
          <span className="text-xs font-mono tracking-widest text-neutral-400 uppercase font-semibold">
            // Email Preferences
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            Unsubscribe
          </h1>
        </div>

        {!email ? (
          <div className="flex items-start gap-3 p-4 rounded-xl border border-amber-500/30 bg-amber-500/5">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-sm text-amber-200/90 leading-relaxed">
              No email address was provided in the link. Open the unsubscribe link
              directly from the email you received, or contact{" "}
              <span className="text-white font-mono">hello@rizmec.com</span>.
            </div>
          </div>
        ) : status === "done" ? (
          <div className="flex items-start gap-3 p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-sm text-emerald-200/90 leading-relaxed">
              <p className="font-semibold text-emerald-300 mb-1">
                You&apos;re unsubscribed.
              </p>
              <p>
                <span className="text-white font-mono">{email}</span> will no
                longer receive outreach emails from RIZMEC. This may take effect
                immediately.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-start gap-3 p-4 rounded-xl border border-white/10 bg-white/[0.02]">
              <MailX className="w-5 h-5 text-neutral-400 shrink-0 mt-0.5" />
              <div className="text-sm text-neutral-300 leading-relaxed font-sans">
                <p className="mb-1">
                  Confirm that you want to stop receiving outreach emails at:
                </p>
                <p className="text-white font-mono break-all">{email}</p>
              </div>
            </div>

            {status === "error" && (
              <div className="flex items-start gap-3 p-4 rounded-xl border border-rose-500/30 bg-rose-500/5">
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div className="text-sm text-rose-200/90 leading-relaxed">
                  {error}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={confirm}
                disabled={status === "loading"}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white text-black text-xs font-mono font-bold uppercase tracking-wider hover:bg-neutral-200 transition-all disabled:opacity-50"
              >
                {status === "loading" ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <MailX className="w-3.5 h-3.5" />
                )}
                <span>{status === "loading" ? "Processing..." : "Confirm unsubscribe"}</span>
              </button>
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-white/15 text-neutral-300 text-xs font-mono uppercase tracking-wider hover:text-white hover:bg-white/5 transition-all"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Back to home</span>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
