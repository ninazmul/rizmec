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
  BookOpen,
  Binary,
} from "lucide-react";
import { TiltCard } from "@/components/ui/TiltCard";
import { CyberGlowMesh } from "@/components/ui/CyberGlowMesh";
import { COMPANY_IDENTITY, FOUNDER_INFO } from "@/constants/verifiedData";
import { getTeamMemberBySlug } from "@/lib/actions/team.actions";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "About RIZMEC — Founder-Led Software Engineering",
  description:
    "Meet the founder and learn how RIZMEC builds custom web applications, business platforms, and workflow automation for teams in Bangladesh and overseas.",
  keywords: [
    "About RIZMEC",
    "RIZMEC software engineering",
    "founder-led software company",
    "ERP LMS CMS development",
    "REST API and workflow automation",
    "Next.js React TypeScript",
    "software company Bangladesh",
  ],
  alternates: {
    canonical: "https://rizmec.com/about",
  },
};

export default async function AboutPage() {
  const founderRes = await getTeamMemberBySlug(FOUNDER_INFO.slug);
  const founder = founderRes.success && founderRes.data?.published !== false
    ? founderRes.data || FOUNDER_INFO
    : FOUNDER_INFO;

  return (
    <div className="relative overflow-hidden pt-36 pb-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24">
      <CyberGlowMesh intensity="low" />

      {/* Header */}
      <div data-reveal className="max-w-3xl space-y-6 relative">
        <span className="text-xs font-mono tracking-widest text-emerald-400 uppercase font-semibold flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          // About RIZMEC
        </span>
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white text-chrome">
          Software for the work behind your business.
        </h1>
        <p className="text-lg sm:text-xl text-neutral-400 font-light leading-relaxed font-sans">
          RIZMEC is a founder-led software engineering company based in Dhaka, Bangladesh. We build custom web applications, ERP, LMS and CMS platforms, APIs, and workflow automation for clients in Bangladesh, Australia, and Ireland.
        </p>
      </div>

      {/* Brand Philosophy / Manifesto with 3D Depth */}
      <TiltCard data-reveal maxTilt={4} glareOpacity={0.12}>
        <div className="p-8 sm:p-14 rounded-3xl border border-white/15 bg-neutral-900/50 backdrop-blur-2xl space-y-8 shadow-2xl relative">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono text-xs tracking-widest text-neutral-300 uppercase">
              HOW WE WORK
            </span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-bold text-white tracking-tight text-chrome">
            We start with your workflows.
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm text-neutral-300 leading-relaxed font-sans">
            <p>
              We learn how your team works today, then agree on the people, tasks, records, and permissions the software needs to support.
            </p>
            <p>
              From custom web apps to ERP and learning platforms, our founder works directly with stakeholders on discovery, scoping, architecture, development, and deployment.
            </p>
          </div>
        </div>
      </TiltCard>

      {/* Founder-led delivery and project process */}
      <div className="space-y-8 relative">
        <div data-reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-mono tracking-widest text-cyan-400 uppercase font-semibold flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              // From Discovery to Deployment
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mt-2 text-chrome">
              How a project moves forward
            </h2>
          </div>
          <a
            href={`/p/${FOUNDER_INFO.slug}`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-mono text-neutral-300 hover:text-white transition-all backdrop-blur-md self-start sm:self-auto group"
          >
            <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
            <span>Meet the founder</span>
            <ArrowUpRight className="w-3 h-3 text-neutral-400 group-hover:text-cyan-400 transition-colors" />
          </a>
        </div>

        <TiltCard data-reveal maxTilt={4} glareOpacity={0.12}>
          <div className="p-8 sm:p-12 rounded-3xl border border-white/15 bg-neutral-900/60 backdrop-blur-2xl space-y-10 shadow-2xl relative overflow-hidden">
            {/* Subtle decorative glow */}
            <div className="absolute -right-24 -top-24 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10">
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 text-xs font-mono">
                  <Binary className="w-3.5 h-3.5" />
                  <span>Founder-led delivery</span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  From the first conversation to a working handover
                </h3>

                <p className="text-sm sm:text-base text-neutral-300 leading-relaxed font-sans">
                  <strong className="text-white font-semibold">RIZMEC</strong> works directly with clients to understand how work gets done, where manual steps can be reduced, and what a useful first release should include.
                </p>

                <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed font-sans">
                  Projects can include custom web applications, ERP, LMS or CMS modules, REST APIs, RAG features, and n8n or Make workflows. The scope and tools are chosen to fit the team and its existing systems.
                </p>

                <div className="pt-2">
                  <a
                    href={`/p/${FOUNDER_INFO.slug}`}
                    className="inline-flex items-center gap-2.5 text-xs font-mono text-cyan-400 hover:text-cyan-300 font-medium transition-colors group"
                  >
                    <span>View the founder&apos;s experience and projects</span>
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </div>
              </div>

              {/* Etymology Lineage Visualizer */}
              <div className="lg:col-span-5 space-y-4">
                <div className="p-6 rounded-2xl border border-white/10 bg-neutral-950/70 backdrop-blur-xl space-y-6">
                  <div className="text-xs font-mono uppercase tracking-wider text-neutral-400 flex items-center justify-between">
                    <span>// Delivery Path</span>
                    <span className="text-cyan-400 font-semibold">Discover &rarr; Deploy</span>
                  </div>

                  {/* Step 1 */}
                  <div className="relative pl-6 pb-6 border-l border-white/10 space-y-1">
                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-cyan-500/20 border-2 border-cyan-400 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                    </div>
                    <div className="font-mono text-sm font-bold text-white flex items-center gap-2">
                      <span>Discover</span>
                      <span className="text-[10px] text-neutral-500 font-normal">Listen &amp; scope</span>
                    </div>
                    <p className="text-xs text-neutral-400 font-sans">
                      Map the current workflow, clarify the users and constraints, and agree on a practical first release.
                    </p>
                  </div>

                  {/* Step 2 */}
                  <div className="relative pl-6 pb-6 border-l border-white/10 space-y-1">
                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    </div>
                    <div className="font-mono text-sm font-bold text-white flex items-center gap-2">
                      <span>Build</span>
                      <span className="text-[10px] text-neutral-500 font-normal">Develop &amp; review</span>
                    </div>
                    <p className="text-xs text-neutral-400 font-sans">
                      Develop the agreed features, connect the required services, and review progress with stakeholders.
                    </p>
                  </div>

                  {/* Step 3 */}
                  <div className="relative pl-6 space-y-1">
                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-white/20 border-2 border-white flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    </div>
                    <div className="font-mono text-sm font-bold text-white text-chrome flex items-center gap-2">
                      <span>Deploy</span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-white/10 text-white">Handover</span>
                    </div>
                    <p className="text-xs text-neutral-400 font-sans">
                      Prepare the release for its target environment and hand over the project with the agreed documentation.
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
        <div data-reveal>
          <span className="text-xs font-mono tracking-widest text-emerald-400 uppercase font-semibold flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            // Core Principles
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mt-2 text-chrome">
            How We Approach Software
          </h2>
        </div>

        <div data-reveal-stagger className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <TiltCard data-reveal maxTilt={8} glareOpacity={0.15}>
            <div className="p-8 rounded-2xl border border-white/10 bg-neutral-900/40 backdrop-blur-xl space-y-4 h-full">
              <div className="font-mono text-2xl font-black text-white text-chrome">01</div>
              <h3 className="text-lg font-bold text-white">Business-First Architecture</h3>
              <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                We start with your operational workflows, user roles, and business constraints — designing software that directly solves operational bottlenecks rather than adding unnecessary complexity.
              </p>
            </div>
          </TiltCard>

          <TiltCard data-reveal maxTilt={8} glareOpacity={0.15}>
            <div className="p-8 rounded-2xl border border-white/10 bg-neutral-900/40 backdrop-blur-xl space-y-4 h-full">
              <div className="font-mono text-2xl font-black text-white text-chrome">02</div>
              <h3 className="text-lg font-bold text-white">Production Reliability</h3>
              <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                We deploy web applications to Linux VPS environments using tools such as Docker, Coolify, Nginx, or PM2 when they fit the project. Ongoing monitoring and maintenance can be scoped separately.
              </p>
            </div>
          </TiltCard>

          <TiltCard data-reveal maxTilt={8} glareOpacity={0.15}>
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
      <TiltCard data-reveal maxTilt={3} glareOpacity={0.1}>
        <div className="p-8 sm:p-12 rounded-3xl border border-white/15 bg-neutral-950/80 backdrop-blur-xl flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl">
          <div className="space-y-2 text-center md:text-left">
            <h3 className="text-2xl font-bold text-white tracking-tight">
              Working from Dhaka with clients in three countries
            </h3>
            <p className="text-xs text-neutral-400 font-mono">
            Based in Dhaka, working with clients in Bangladesh, Australia, and Ireland.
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
        <div data-reveal>
          <span className="text-xs font-mono tracking-widest text-cyan-400 uppercase font-semibold flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            // Leadership
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mt-2 text-chrome">
            Founder &amp; Engineering Direction
          </h2>
          <p className="text-sm text-neutral-400 mt-2 font-sans max-w-2xl">
            RIZMEC is founder-led. N.I. Nazmul works directly with clients on discovery, architecture, development, and deployment.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Founder Card */}
          <div className="lg:col-span-7">
            <TiltCard data-reveal maxTilt={6} glareOpacity={0.15}>
              <div className="p-8 sm:p-10 rounded-3xl border border-white/15 bg-neutral-900/50 backdrop-blur-2xl space-y-6 shadow-2xl">
                <div className="flex flex-col sm:flex-row sm:items-center gap-6">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden border border-white/20 bg-neutral-950 shrink-0">
                    <img
                      src={founder.avatar}
                      alt={founder.name}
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
                      {founder.name}
                    </h3>
                    <p className="text-xs font-mono text-cyan-300 mt-0.5">
                      {founder.title}, {COMPANY_IDENTITY.name}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-neutral-300 leading-relaxed font-sans">
                  {founder.bio}
                </p>

                <div className="space-y-3 pt-2">
                  <div className="text-xs font-mono text-neutral-400 uppercase tracking-wider">
                    Core Specializations
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {founder.technologies.slice(0, 6).map((tech: string) => (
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
                      <span>View Founder Portfolio</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>

                  <div className="flex items-center gap-3 text-xs font-mono text-neutral-400">
                    <a
                    href={founder.socialLinks.github}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-white transition-colors"
                    >
                      GitHub
                    </a>
                    <span>/</span>
                    <a
                    href={founder.socialLinks.linkedin}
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
                N.I. Nazmul works directly with clients to understand requirements, plan the system, and guide technical delivery.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-white/10 bg-neutral-900/30 space-y-3">
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <Code2 className="w-4 h-4 text-cyan-400" />
                Defensive First-Principles Code
              </div>
              <p className="text-xs text-neutral-400 font-sans leading-relaxed">
                Projects use tools suited to their needs, including TypeScript, database schema validation, role-based access control, and server-side checks where appropriate.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-white/10 bg-neutral-900/30 space-y-3">
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <Globe2 className="w-4 h-4 text-indigo-400" />
                International Commercial Readiness
              </div>
              <p className="text-xs text-neutral-400 font-sans leading-relaxed">
                Work has included education portals and business platforms for clients in Bangladesh, Australia, and Ireland. Features and integrations are scoped to each project.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
