"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { FolderGit2, ArrowUpRight, ExternalLink, Activity, Zap, Layers, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { TiltCard } from "@/components/ui/TiltCard";
import { getPortfolioTheme } from "./portfolioTheme";

const GithubIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      clipRule="evenodd"
    />
  </svg>
);

interface ProjectItem {
  title: string;
  description: string;
  role?: string;
  technologies?: string[];
  liveUrl?: string;
  githubUrl?: string;
  imageUrl?: string;
  metrics?: string[];
  featured?: boolean;
  slug?: string;
}

interface ProjectShowcase3DProps {
  projects: ProjectItem[];
  theme?: string;
}

const INITIAL_VISIBLE = 4;
const LOAD_MORE_COUNT = 4;

function formatMetricText(metric: any): string {
  if (typeof metric === "string") return metric;
  if (metric?.label && metric?.value) {
    return `${metric.label}: ${metric.value}${metric.change ? ` (${metric.change})` : ""}`;
  }
  if (typeof metric === "object") {
    return metric?.value || metric?.label || "";
  }
  return String(metric);
}

function getProjectDomain(project: ProjectItem) {
  const text = `${project.title} ${project.description || ""} ${(project.technologies || []).join(" ")}`.toLowerCase();
  if (/workflow|automation|n8n|make\.com/.test(text)) return "Workflow Automation";
  if (/erp|lms|cms|platform|rbac/.test(text)) return "Business Platform";
  if (/rag|ai|llm|assistant/.test(text)) return "AI / Data System";
  if (/commerce|shop|store|payment/.test(text)) return "Commerce";
  if (/media|video|youtube|content/.test(text)) return "Media System";
  return "Production Build";
}

export function ProjectShowcase3D({ projects = [], theme = "obsidian" }: ProjectShowcase3DProps) {
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const tokens = getPortfolioTheme(theme);

  useEffect(() => {
    if (!selectedProject) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProject(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedProject]);

  if (!projects || projects.length === 0) {
    return null;
  }

  const visibleProjects = projects.slice(0, visibleCount);
  const hasMore = visibleCount < projects.length;
  const remaining = projects.length - visibleCount;

  return (
    <section id="projects" className="space-y-8 sm:space-y-10 pt-14 sm:pt-16 border-t border-white/10 scroll-mt-24">
      <div className="space-y-2">
        <span
          className={`text-xs font-mono tracking-widest ${tokens.accentText} uppercase font-semibold flex items-center gap-2`}
        >
          <FolderGit2 className="w-4 h-4" />
          <span>// Engineering Showcase</span>
        </span>
        <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-chrome">
          Featured Architecture &amp; Projects
        </h2>
        <p className="text-xs sm:text-sm text-neutral-400 font-light max-w-xl">
          Mission-critical systems, distributed applications, and engineering deliverables built with measurable impact.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        {visibleProjects.map((project, idx) => (
          <motion.div
            key={`${project.title}-${idx}`}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 0.4, delay: Math.min(idx * 0.06, 0.24) }}
            className="relative group perspective-2000"
          >
            {/* Hover Halo */}
            <div
              className={`absolute -inset-1 rounded-3xl bg-gradient-to-r ${tokens.haloGradient} blur-xl opacity-0 group-hover:opacity-90 transition-opacity duration-500 pointer-events-none`}
            />

            <TiltCard
              maxTilt={7}
              glareOpacity={0.2}
              glowColor={tokens.glowRgba}
              className="w-full h-full"
            >
              <div className="relative h-full p-5 sm:p-7 rounded-3xl border border-white/[0.14] bg-slate-950/75 backdrop-blur-2xl hover:border-cyan-300/35 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between space-y-6 overflow-hidden shadow-2xl">
                {/* Ambient Orbs */}
                <div className="absolute -top-20 -right-20 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-cyan-500/20 transition-colors duration-500" />
                <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-indigo-500/20 transition-colors duration-500" />

                <div className="space-y-4 relative z-10">
                  {project.imageUrl && (
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="block w-full aspect-video rounded-2xl overflow-hidden bg-neutral-950 border border-white/10 relative shadow-inner text-left group/img"
                      aria-label={`Inspect ${project.title}`}
                    >
                      <img
                        src={project.imageUrl}
                        alt={project.title}
                        className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover/img:opacity-100 transition-opacity flex items-end justify-end p-3">
                        <span className="px-2.5 py-1 rounded-lg bg-black/75 border border-white/15 text-[10px] font-mono text-white">
                          Quick Inspect
                        </span>
                      </div>
                    </button>
                  )}
                  {!project.imageUrl && <button type="button" onClick={() => setSelectedProject(project)} className="aspect-[16/6] w-full rounded-xl border border-dashed border-cyan-200/20 bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,.12),transparent_65%)] text-[10px] font-mono uppercase tracking-[.2em] text-cyan-100/70 hover:border-cyan-200/40">System map · quick inspect</button>}

                  {/* Role & Badge */}
                  <div className="flex items-center justify-between gap-2 text-xs font-mono text-neutral-400">
                    <span className={`${tokens.accentText} font-semibold uppercase tracking-wider truncate`}>
                      {project.role || "Lead Architect"}
                    </span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="rounded-full border border-cyan-200/15 bg-cyan-200/[0.05] px-2 py-0.5 text-[9px] text-cyan-100/80">{getProjectDomain(project)}</span>
                      {project.featured && <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px]">Featured</span>}
                    </div>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-bold text-white group-hover:text-neutral-100 transition-colors">
                    {project.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed font-light line-clamp-4">
                    {project.description}
                  </p>

                  {/* Measurable Outcomes */}
                  {project.metrics && project.metrics.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <div className="text-[11px] font-mono text-neutral-400 uppercase flex items-center gap-1.5">
                        <Activity className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Key Verified Outcomes</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {project.metrics.map((metric: any, mIdx: number) => (
                          <div
                            key={mIdx}
                            className="px-3 py-2 rounded-xl bg-white/[0.03] border border-white/10 text-xs font-mono text-neutral-200 flex items-start gap-2"
                          >
                            <Zap className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${tokens.accentText}`} />
                            <span className="leading-snug">{formatMetricText(metric)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Technologies */}
                  {project.technologies && project.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {project.technologies.map((t, tIdx) => (
                        <span
                          key={tIdx}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-white/[0.04] text-neutral-300 border border-white/10"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Action Links */}
                <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs font-mono relative z-10">
                  <div className="flex items-center gap-3.5">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 py-1 text-neutral-400 hover:text-white transition-colors"
                      >
                        <GithubIcon className="w-3.5 h-3.5" />
                        <span>Source</span>
                      </a>
                    )}
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className={`inline-flex items-center gap-1.5 py-1 ${tokens.accentText} hover:opacity-80 transition-opacity`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Live App</span>
                      </a>
                    )}
                  </div>

                  {project.slug ? (
                    <Link
                      href={`/work/${project.slug}`}
                      className="inline-flex items-center gap-1 text-white font-bold group-hover:translate-x-0.5 transition-transform"
                    >
                      <span>Project Details</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="inline-flex items-center gap-1.5 text-neutral-300 hover:text-white font-semibold transition-colors"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>Inspect Brief</span>
                    </button>
                  )}
                </div>
              </div>
            </TiltCard>
          </motion.div>
        ))}
      </div>

      {/* Show More */}
      {hasMore && (
        <div className="flex flex-col items-center gap-2 pt-2">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + LOAD_MORE_COUNT)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/15 bg-white/[0.04] text-white/80 hover:text-white hover:border-white/30 hover:bg-white/[0.08] transition-all font-mono text-xs uppercase tracking-widest group"
          >
            <span>Show More</span>
            <span className="text-neutral-500 group-hover:text-neutral-300 transition-colors">
              ({remaining} remaining)
            </span>
          </button>
        </div>
      )}

      {/* Quick-Inspect Architecture Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={selectedProject.title}
              className="w-full sm:max-w-2xl max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-white/15 bg-neutral-950 p-6 sm:p-8 space-y-5 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className={`text-xs font-mono uppercase tracking-wider ${tokens.accentText}`}>
                    {selectedProject.role || "Lead Architect"}
                  </span>
                  <h3 className="text-2xl font-bold text-white">{selectedProject.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close modal"
                  className="p-2 rounded-xl border border-white/10 bg-white/[0.04] text-neutral-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {selectedProject.imageUrl && (
                <div className="aspect-video w-full rounded-2xl overflow-hidden border border-white/10 bg-neutral-900">
                  <img
                    src={selectedProject.imageUrl}
                    alt={selectedProject.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <p className="text-sm text-neutral-300 leading-relaxed font-light whitespace-pre-line">
                {selectedProject.description}
              </p>

              {selectedProject.metrics && selectedProject.metrics.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-mono text-neutral-400 uppercase">Verified Outcomes</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedProject.metrics.map((metric, mIdx) => (
                      <div
                        key={mIdx}
                        className="px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs font-mono text-neutral-200 flex items-start gap-2"
                      >
                        <Zap className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${tokens.accentText}`} />
                        <span>{formatMetricText(metric)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedProject.technologies && selectedProject.technologies.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {selectedProject.technologies.map((t, tIdx) => (
                    <span
                      key={tIdx}
                      className="px-2.5 py-1 rounded-lg text-xs font-mono bg-white/[0.04] text-neutral-300 border border-white/10"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}

              {(selectedProject.liveUrl || selectedProject.githubUrl) && (
                <div className="pt-4 border-t border-white/10 flex flex-wrap gap-3 font-mono text-xs">
                  {selectedProject.liveUrl && (
                    <a
                      href={selectedProject.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-black font-bold hover:bg-neutral-200 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open Live Deployment</span>
                    </a>
                  )}
                  {selectedProject.githubUrl && (
                    <a
                      href={selectedProject.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/15 bg-white/[0.04] text-white hover:bg-white/[0.08] transition-colors"
                    >
                      <GithubIcon className="w-3.5 h-3.5" />
                      <span>View Source Code</span>
                    </a>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
