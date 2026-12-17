import React from "react";
import { Metadata } from "next";
import { ShieldCheck, Lock, Terminal, Cpu, FileCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Security Practices — RIZMEC",
  description: "An overview of access control, input validation, and data handling practices used in RIZMEC projects.",
};

export default function SecurityPage() {
  return (
    <div className="pt-36 pb-28 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
      <div className="space-y-4">
        <span className="text-xs font-mono tracking-widest text-neutral-400 uppercase font-semibold">
          // Trust & Integrity
        </span>
        <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white">
          Security in Our Software Projects
        </h1>
        <p className="text-lg text-neutral-400 font-light leading-relaxed">
          Security needs depend on each project. Common practices include server-side permission checks, input validation, and careful handling of application data.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="p-8 rounded-xl border border-white/10 bg-neutral-950 space-y-3">
          <Lock className="w-5 h-5 text-white" />
          <h3 className="text-base font-bold text-white">Access Links</h3>
          <p className="text-xs text-neutral-400 leading-relaxed">
            Where a feature needs a public link, access is based on a generated token rather than exposing a database record identifier.
          </p>
        </div>

        <div className="p-8 rounded-xl border border-white/10 bg-neutral-950 space-y-3">
          <FileCheck className="w-5 h-5 text-white" />
          <h3 className="text-base font-bold text-white">Input Validation</h3>
          <p className="text-xs text-neutral-400 leading-relaxed">
            Forms and API requests can be checked on the server so invalid data is rejected before it is saved or processed.
          </p>
        </div>

        <div className="p-8 rounded-xl border border-white/10 bg-neutral-950 space-y-3">
          <ShieldCheck className="w-5 h-5 text-white" />
          <h3 className="text-base font-bold text-white">Server-Side RBAC Enforcement</h3>
          <p className="text-xs text-neutral-400 leading-relaxed">
            For projects with user roles, protected operations check permissions on the server as well as in the interface.
          </p>
        </div>

        <div className="p-8 rounded-xl border border-white/10 bg-neutral-950 space-y-3">
          <Terminal className="w-5 h-5 text-white" />
          <h3 className="text-base font-bold text-white">Project-Specific Safeguards</h3>
          <p className="text-xs text-neutral-400 leading-relaxed">
            Logging, backups, and deployment safeguards are selected to fit the application, hosting environment, and agreed maintenance scope.
          </p>
        </div>
      </div>
    </div>
  );
}
