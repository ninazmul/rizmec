"use client";

import React, { useState, useEffect } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { Terminal } from "lucide-react";
import { PortfolioNav } from "./PortfolioNav";
import { PortfolioHero3D } from "./PortfolioHero3D";
import { TechMasteryMatrix } from "./TechMasteryMatrix";
import { ProjectShowcase3D } from "./ProjectShowcase3D";
import { CareerTimeline } from "./CareerTimeline";
import { DirectContactSection } from "./DirectContactSection";
import { ParticleConstellation } from "./ParticleConstellation";
import { ResumePrintView } from "./ResumePrintView";
import { CyberGlowMesh } from "@/components/ui/CyberGlowMesh";
import { getPortfolioTheme } from "./portfolioTheme";

interface PortfolioPublicViewProps {
  member: any;
  assignedProjects?: any[];
}

export function PortfolioPublicView({ member, assignedProjects = [] }: PortfolioPublicViewProps) {
  const initialTheme = member.themeConfig?.preset || "obsidian";
  const [theme, setTheme] = useState<string>(initialTheme);
  const [bootVisible, setBootVisible] = useState(false);
  const [bootReplay, setBootReplay] = useState(0);
  const [bootReady, setBootReady] = useState(false);

  useEffect(() => {
    const key = `portfolio-boot:${member.slug}`;
    if (window.sessionStorage.getItem(key)) return;
    setBootVisible(true);
    const ready = window.setTimeout(() => setBootReady(true), 2500);
    const exit = window.setTimeout(() => {
      setBootVisible(false);
      window.sessionStorage.setItem(key, "1");
    }, 3300);
    return () => { window.clearTimeout(ready); window.clearTimeout(exit); };
  }, [member.slug, bootReplay]);

  const replayBoot = () => {
    setBootReady(false);
    setBootVisible(true);
    setBootReplay((value) => value + 1);
    window.setTimeout(() => setBootReady(true), 2500);
    window.setTimeout(() => setBootVisible(false), 3300);
  };
  const skipBoot = () => {
    setBootVisible(false);
    window.sessionStorage.setItem(`portfolio-boot:${member.slug}`, "1");
  };

  const tokens = getPortfolioTheme(theme);

  // Combine customProjects with any assigned projects if available
  const allProjects = [
    ...(member.customProjects || []).map((p: any) => ({
      ...p,
      metrics: (p.metrics || []).map((m: any) =>
        typeof m === "string"
          ? m
          : m?.label && m?.value
          ? `${m.label}: ${m.value}${m.change ? ` (${m.change})` : ""}`
          : String(m)
      ),
    })),
    ...assignedProjects.map((p) => ({
      title: p.title,
      description: p.summary || p.description,
      role: p.role || "Lead Engineer",
      technologies: p.technologies || [],
      slug: p.slug,
      liveUrl: p.liveUrl || "",
      githubUrl: p.githubUrl,
      imageUrl: p.coverImage || p.thumbnail || p.images?.[0],
      metrics: (p.metrics || []).map((m: any) =>
        typeof m === "string"
          ? m
          : m?.label && m?.value
          ? `${m.label}: ${m.value}${m.change ? ` (${m.change})` : ""}`
          : typeof m === "object"
          ? m?.value || m?.label || ""
          : String(m)
      ),
      featured: p.featured,
    })),
  ];

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <MotionConfig reducedMotion="user">
    <div
      className={`portfolio-dossier min-h-screen ${tokens.pageBg} selection:bg-white selection:text-black relative transition-colors duration-500 overflow-x-clip`}
    >
      {/* 3D Perspective Grid & Ambient Depth Backdrop */}
      <div className="no-print fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            backgroundSize: "48px 48px",
            backgroundImage: `linear-gradient(to right, ${tokens.gridColor} 1px, transparent 1px), linear-gradient(to bottom, ${tokens.gridColor} 1px, transparent 1px)`,
            maskImage: "radial-gradient(ellipse 80% 60% at 50% 15%, #000 40%, transparent 100%)",
            WebkitMaskImage: "radial-gradient(ellipse 80% 60% at 50% 15%, #000 40%, transparent 100%)",
          }}
        />
        <CyberGlowMesh intensity="low" />
      </div>

      {/* Interactive 3D Particle Constellation */}
      <div className="no-print">
        <ParticleConstellation theme={theme} />
      </div>
      <button type="button" onClick={replayBoot} aria-label="Replay terminal boot sequence" className="no-print fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/90 px-3 py-2 text-[10px] font-mono uppercase tracking-wider text-slate-300 shadow-lg backdrop-blur hover:border-cyan-300/40 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300">
        <Terminal className="h-3.5 w-3.5 text-cyan-300" /> Boot log
      </button>

      <AnimatePresence>
        {bootVisible && (
          <motion.div initial={{ clipPath: "inset(0 0 0 0)" }} animate={bootReady ? { clipPath: "inset(0 0 100% 0)" } : { clipPath: "inset(0 0 0 0)" }} exit={{ clipPath: "inset(0 0 100% 0)" }} transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }} className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050b16] p-5 font-mono text-sm text-slate-200">
            <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-cyan-300/20 bg-slate-950 shadow-2xl shadow-cyan-950/30">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-[10px] uppercase tracking-[.2em] text-slate-400"><span>Field terminal // session init</span><button onClick={skipBoot} className="rounded-md border border-white/15 px-2.5 py-1 text-cyan-200 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300">Skip / Enter Dossier</button></div>
              <div className="space-y-4 p-5 sm:p-7 text-xs sm:text-sm leading-relaxed">
                <p><span className="text-cyan-300">$</span> Resolving dossier <b className="text-white">/p/{member.slug}</b> • Dhaka, Bangladesh • Forward Deployed &amp; Full-Stack Engineer</p>
                <p><span className="text-cyan-300">$</span> Hydrating telemetry: 30+ shipped apps, 30% faster REST APIs, 40% faster queries, 25% less manual ops</p>
                <p><span className="text-cyan-300">$</span> Mounting modules: RBAC, ERP/LMS/CMS engines, RAG &amp; n8n/Make workflows, Linux VPS/Docker/Coolify</p>
                <p className={bootReady ? "text-emerald-300" : "text-slate-500"}><span className="text-cyan-300">$</span> Status: {bootReady ? "[READY] — entering live dossier" : "[INITIALIZING]"}<span className="ml-1 animate-pulse">▌</span></p>
              </div>
              <div className="h-1 bg-white/5"><motion.div initial={{ scaleX: 0 }} animate={{ scaleX: bootReady ? 1 : 0.68 }} transition={{ duration: 2.45, ease: "linear" }} className="h-full origin-left bg-cyan-300" /></div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Glassmorphic HUD Navigation */}
      <div className="no-print">
        <PortfolioNav
          name={member.name}
          activeTheme={theme}
          onThemeChange={setTheme}
          onPrintResume={handlePrint}
          resumeUrl={member.resumeUrl}
        />
      </div>

      {/* Main Content Stage */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16 relative z-10 no-print">
        <PortfolioHero3D
          member={member}
          theme={theme}
          projectsCount={allProjects.length}
          onPrintResume={handlePrint}
        />

        <TechMasteryMatrix
          skills={member.skills || []}
          technologies={member.technologies || []}
          theme={theme}
        />

        <ProjectShowcase3D projects={allProjects} theme={theme} />

        <CareerTimeline
          experience={member.experience || []}
          education={member.education || []}
          certifications={member.certifications || []}
          achievements={member.achievements || []}
          theme={theme}
        />

        <DirectContactSection
          memberId={member._id}
          name={member.name}
          contactInfo={member.contactInfo}
          theme={theme}
        />

        {/* Footer */}
        <footer className="py-10 sm:py-12 border-t border-white/10 text-center font-mono text-xs text-neutral-500 space-y-3">
          <p className="text-neutral-400">
            &copy; {new Date().getFullYear()} {member.name}. All rights reserved.
          </p>
          <div className="flex items-center justify-center gap-2 text-[11px] text-neutral-500">
            <span>Powered by</span>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-bold tracking-wider text-neutral-300 hover:text-white transition-colors"
            >
              <span className={`w-1.5 h-1.5 rounded-full ${tokens.accentDot} animate-pulse`} />
              <span>RIZMEC</span>
            </a>
            <span className="text-neutral-600">&bull;</span>
            <span className="text-neutral-500 font-light">Verified Engineering Network</span>
          </div>
        </footer>
      </main>

      {/* ATS Printable Resume View (activated during window.print()) */}
      <ResumePrintView member={member} projects={allProjects} />
    </div>
    </MotionConfig>
  );
}
