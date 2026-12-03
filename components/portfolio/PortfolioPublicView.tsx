"use client";

import React, { useState } from "react";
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
    <div
      className={`min-h-screen ${tokens.pageBg} selection:bg-white selection:text-black relative transition-colors duration-500 overflow-x-clip`}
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
      <ResumePrintView member={member} />
    </div>
  );
}
