import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import {
  ArrowUpRight,
  ShieldCheck,
  Cpu,
  Code2,
  Globe2,
  Sparkles,
  Terminal,
  CheckCircle2,
  ExternalLink,
  BookOpen,
  Binary,
} from "lucide-react";
import { TiltCard } from "@/components/ui/TiltCard";
import { CyberGlowMesh } from "@/components/ui/CyberGlowMesh";
import { COMPANY_IDENTITY, FOUNDER_INFO } from "@/constants/verifiedData";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "About RIZMEC — Algorithmic Heritage & Software Architecture",
  description:
    "Learn about RIZMEC's founder-led software engineering company, our algorithmic heritage inspired by Al-Khwarizmi (the Father of Algorithms), architectural principles, and commitment to building reliable digital infrastructure.",
  keywords: [
    "About RIZMEC",
    "RIZMEC software engineering",
    "Al-Khwarizmi algorithm",
    "Rizmec origin",
    "founder-led software company",
    "custom software development",
    "business web applications",
    "software company Bangladesh",
  ],
  alternates: {
    canonical: "https://rizmec.com/about",
  },
};

export default function AboutPage() {
  return (
    <div className="relative overflow-hidden pt-36 pb-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24">
      <CyberGlowMesh intensity="low" />

      {/* Header */}
      <div className="max-w-3xl space-y-6 relative">
        <span className="text-xs font-mono tracking-widest text-emerald-400 uppercase font-semibold flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          // About RIZMEC
        </span>
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white text-chrome">
          Engineering digital infrastructure that helps businesses scale.
        </h1>
        <p className="text-lg sm:text-xl text-neutral-400 font-light leading-relaxed font-sans">
          Rizmec is an ambitious, founder-led technology engineering company based in Bangladesh, targeting international clients. We engineer custom software, business operating platforms, and practical automation systems that give businesses operational control and clarity.
        </p>
      </div>

      {/* Brand Philosophy / Manifesto with 3D Depth */}
      <TiltCard maxTilt={4} glareOpacity={0.12}>
        <div className="p-8 sm:p-14 rounded-3xl border border-white/15 bg-neutral-900/50 backdrop-blur-2xl space-y-8 shadow-2xl relative">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono text-xs tracking-widest text-neutral-300 uppercase">
              THE RIZMEC PHILOSOPHY
            </span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-bold text-white tracking-tight text-chrome">
            &quot;From Algorithms to Engineered Intelligence.&quot;
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm text-neutral-300 leading-relaxed font-sans">
            <p>
              Software should not be an endless chain of fragile templates or superficial wrappers. Real businesses require systems that accurately model their operational rules, safeguard critical data, and operate reliably day in and day out.
            </p>
            <p>
              At Rizmec, we build from first-principles engineering: clean data schemas, strict type safety, responsive user interfaces, and practical automation pipelines that eliminate manual bottlenecks and deliver measurable commercial return on investment.
            </p>
          </div>
        </div>
      </TiltCard>

      {/* Algorithmic Heritage & Etymology: The Origin of RIZMEC */}
      <div className="space-y-8 relative">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-mono tracking-widest text-cyan-400 uppercase font-semibold flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              // Algorithmic Heritage &amp; Etymology
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mt-2 text-chrome">
              The Genesis of Our Name
            </h2>
          </div>
          <a
            href="https://en.wikipedia.org/wiki/Al-Khwarizmi"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-mono text-neutral-300 hover:text-white transition-all backdrop-blur-md self-start sm:self-auto group"
          >
            <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
            <span>Al-Khwarizmi on Wikipedia</span>
            <ExternalLink className="w-3 h-3 text-neutral-400 group-hover:text-cyan-400 transition-colors" />
          </a>
        </div>

        <TiltCard maxTilt={4} glareOpacity={0.12}>
          <div className="p-8 sm:p-12 rounded-3xl border border-white/15 bg-neutral-900/60 backdrop-blur-2xl space-y-10 shadow-2xl relative overflow-hidden">
            {/* Subtle decorative glow */}
            <div className="absolute -right-24 -top-24 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10">
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 text-xs font-mono">
                  <Binary className="w-3.5 h-3.5" />
                  <span>Honoring Muhammad ibn Musa al-Khwarizmi</span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  From the Father of Algorithms to Modern Engineered Systems
                </h3>

                <p className="text-sm sm:text-base text-neutral-300 leading-relaxed font-sans">
                  The name <strong className="text-white font-semibold">RIZMEC</strong> is deeply anchored in computer science history. It traces its origin directly to <strong className="text-cyan-300 font-semibold">Muhammad ibn Musa al-Khwarizmi</strong> (c. 780 – c. 850 CE) — the foundational 9th-century Persian polymath and master mathematician of Baghdad&apos;s House of Wisdom, universally recognized as the <strong className="text-white font-semibold">Father of Algorithms</strong>.
                </p>

                <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed font-sans">
                  The term <em>&quot;algorithm&quot;</em> itself originates from the Latinization of his name, <em>Algoritmi</em>, just as his revolutionary treatise introduced <em>algebra</em> (from <em>al-jabr</em>) to human mathematics. Rooted in the phonetic heart of his legacy — <span className="font-mono text-cyan-300 font-medium">al-Khwarizmi</span> &rarr; <span className="font-mono text-emerald-400 font-medium">Rizmi</span> &rarr; <span className="font-mono text-white font-bold tracking-wider">RIZMEC</span> — our company was founded to carry forward that same dedication: translating mathematical rigor into engineered intelligence, robust software architectures, and dependable digital systems.
                </p>

                <div className="pt-2">
                  <a
                    href="https://en.wikipedia.org/wiki/Al-Khwarizmi"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2.5 text-xs font-mono text-cyan-400 hover:text-cyan-300 font-medium transition-colors group"
                  >
                    <span>Read Al-Khwarizmi&apos;s biography and historical impact</span>
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </div>
              </div>

              {/* Etymology Lineage Visualizer */}
              <div className="lg:col-span-5 space-y-4">
                <div className="p-6 rounded-2xl border border-white/10 bg-neutral-950/70 backdrop-blur-xl space-y-6">
                  <div className="text-xs font-mono uppercase tracking-wider text-neutral-400 flex items-center justify-between">
                    <span>// Etymology Lineage</span>
                    <span className="text-cyan-400 font-semibold">9th c. &rarr; Present</span>
                  </div>

                  {/* Step 1 */}
                  <div className="relative pl-6 pb-6 border-l border-white/10 space-y-1">
                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-cyan-500/20 border-2 border-cyan-400 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                    </div>
                    <div className="font-mono text-sm font-bold text-white flex items-center gap-2">
                      <span>Al-Khwārizmī</span>
                      <span className="text-[10px] text-neutral-500 font-normal">الخوارزمي</span>
                    </div>
                    <p className="text-xs text-neutral-400 font-sans">
                      Latinized as <em>Algoritmi</em>. Originator of systematic mathematical procedures and universally celebrated as the Father of Algorithms.
                    </p>
                  </div>

                  {/* Step 2 */}
                  <div className="relative pl-6 pb-6 border-l border-white/10 space-y-1">
                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    </div>
                    <div className="font-mono text-sm font-bold text-white flex items-center gap-2">
                      <span>Rizmi</span>
                      <span className="text-[10px] text-neutral-500 font-normal">(Core Phonetic Root)</span>
                    </div>
                    <p className="text-xs text-neutral-400 font-sans">
                      The distilled namesake identity representing mathematical precision, deduction, and algorithmic problem-solving.
                    </p>
                  </div>

                  {/* Step 3 */}
                  <div className="relative pl-6 space-y-1">
                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-white/20 border-2 border-white flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    </div>
                    <div className="font-mono text-sm font-bold text-white text-chrome flex items-center gap-2">
                      <span>RIZMEC</span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-white/10 text-white">Engineering</span>
                    </div>
                    <p className="text-xs text-neutral-400 font-sans">
                      Our modern software engineering company — bridging classical algorithms with engineered intelligence and mission-critical production platforms.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </TiltCard>
      </div>

      {/* Engineering Principles */}
      <div className="space-y-12 relative">
        <div>
          <span className="text-xs font-mono tracking-widest text-emerald-400 uppercase font-semibold flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            // Core Principles
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mt-2 text-chrome">
            How We Approach Software
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <TiltCard maxTilt={8} glareOpacity={0.15}>
            <div className="p-8 rounded-2xl border border-white/10 bg-neutral-900/40 backdrop-blur-xl space-y-4 h-full">
              <div className="font-mono text-2xl font-black text-white text-chrome">01</div>
              <h3 className="text-lg font-bold text-white">Business-First Architecture</h3>
              <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                We start with your operational workflows, user roles, and business constraints — designing software that directly solves operational bottlenecks rather than adding unnecessary complexity.
              </p>
            </div>
          </TiltCard>

          <TiltCard maxTilt={8} glareOpacity={0.15}>
            <div className="p-8 rounded-2xl border border-white/10 bg-neutral-900/40 backdrop-blur-xl space-y-4 h-full">
              <div className="font-mono text-2xl font-black text-white text-chrome">02</div>
              <h3 className="text-lg font-bold text-white">Production Reliability</h3>
              <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                We design scalable cloud and VPS deployment solutions with continuous health monitoring, automated backups, and structured schema migrations to guarantee long-term system stability.
              </p>
            </div>
          </TiltCard>

          <TiltCard maxTilt={8} glareOpacity={0.15}>
            <div className="p-8 rounded-2xl border border-white/10 bg-neutral-900/40 backdrop-blur-xl space-y-4 h-full">
              <div className="font-mono text-2xl font-black text-white text-chrome">03</div>
              <h3 className="text-lg font-bold text-white">Direct Technical Ownership</h3>
              <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                Founder-led technical leadership ensures senior-level architectural oversight, strict code reviews, and transparent communication across every milestone of your engagement.
              </p>
            </div>
          </TiltCard>
        </div>
      </div>

      {/* Global Client Focus Strip */}
      <TiltCard maxTilt={3} glareOpacity={0.1}>
        <div className="p-8 sm:p-12 rounded-3xl border border-white/15 bg-neutral-950/80 backdrop-blur-xl flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl">
          <div className="space-y-2 text-center md:text-left">
            <h3 className="text-2xl font-bold text-white tracking-tight">
              Headquartered in Bangladesh, Engineering Globally
            </h3>
            <p className="text-xs text-neutral-400 font-mono">
              Operating out of Dhaka, Bangladesh — delivering custom software and platforms for international business partners worldwide.
            </p>
          </div>
          <Link
            href="/contact"
            className="px-7 py-3.5 rounded-full bg-white text-black font-mono text-xs font-semibold uppercase tracking-wider hover:bg-neutral-200 transition-all shrink-0 shadow-lg"
          >
            Discuss Your Project
          </Link>
        </div>
      </TiltCard>

      {/* Founder & Leadership Showcase (Founder-Only) */}
      <div className="space-y-12 relative">
        <div>
          <span className="text-xs font-mono tracking-widest text-cyan-400 uppercase font-semibold flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            // Leadership
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mt-2 text-chrome">
            Founder &amp; Engineering Direction
          </h2>
          <p className="text-sm text-neutral-400 mt-2 font-sans max-w-2xl">
            Rizmec operates as an ambitious, founder-led software engineering company. Every architectural decision, schema design, and technical delivery is directly governed by our Founder &amp; Chief Architect.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Founder Card */}
          <div className="lg:col-span-7">
            <TiltCard maxTilt={6} glareOpacity={0.15}>
              <div className="p-8 sm:p-10 rounded-3xl border border-white/15 bg-neutral-900/50 backdrop-blur-2xl space-y-6 shadow-2xl">
                <div className="flex flex-col sm:flex-row sm:items-center gap-6">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden border border-white/20 bg-neutral-950 shrink-0">
                    <img
                      src={FOUNDER_INFO.avatar}
                      alt={FOUNDER_INFO.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-xs font-mono text-emerald-400 uppercase tracking-widest font-semibold">
                        Founder &amp; Chief Architect
                      </span>
                    </div>
                    <h3 className="text-2xl font-bold text-white mt-1">
                      {FOUNDER_INFO.name}
                    </h3>
                    <p className="text-xs font-mono text-cyan-300 mt-0.5">
                      {FOUNDER_INFO.title}, {COMPANY_IDENTITY.name}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-neutral-300 leading-relaxed font-sans">
                  {FOUNDER_INFO.bio}
                </p>

                <div className="space-y-3 pt-2">
                  <div className="text-xs font-mono text-neutral-400 uppercase tracking-wider">
                    Core Specializations
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {FOUNDER_INFO.technologies.slice(0, 6).map((tech) => (
                      <span
                        key={tech}
                        className="px-3 py-1 rounded text-xs font-mono bg-white/5 text-neutral-200 border border-white/10"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                  <Link
                    href={`/p/${FOUNDER_INFO.slug}`}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white text-black font-mono text-xs font-semibold uppercase tracking-wider hover:bg-neutral-200 transition-colors"
                  >
                    <span>View Founder Dossier</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>

                  <div className="flex items-center gap-3 text-xs font-mono text-neutral-400">
                    <a
                      href={FOUNDER_INFO.socialLinks.github}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-white transition-colors"
                    >
                      GitHub
                    </a>
                    <span>/</span>
                    <a
                      href={FOUNDER_INFO.socialLinks.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-white transition-colors"
                    >
                      LinkedIn
                    </a>
                  </div>
                </div>
              </div>
            </TiltCard>
          </div>

          {/* Founder Delivery Model Box */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-2xl border border-white/10 bg-neutral-900/30 space-y-3">
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Senior Technical Ownership
              </div>
              <p className="text-xs text-neutral-400 font-sans leading-relaxed">
                Your technical requirements are scoped, modeled, and architected directly by our Founder &amp; Chief Architect. You work directly with technical leadership without corporate overhead or fragmented agency delegation.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-white/10 bg-neutral-900/30 space-y-3">
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <Code2 className="w-4 h-4 text-cyan-400" />
                Defensive First-Principles Code
              </div>
              <p className="text-xs text-neutral-400 font-sans leading-relaxed">
                Every codebase is built with strict TypeScript typing, declarative schema validations, cryptographic public tokens, and defensive database access patterns for robust production stability.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-white/10 bg-neutral-900/30 space-y-3">
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <Globe2 className="w-4 h-4 text-indigo-400" />
                International Commercial Readiness
              </div>
              <p className="text-xs text-neutral-400 font-sans leading-relaxed">
                Engineered for global B2B operations: asynchronous workflows, localized data compliance, automated email notifications, and auditable client lifecycle portals.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
