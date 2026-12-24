"use client";

import React, { useState, useEffect } from "react";
import {
  MapPin,
  Clock,
  Download,
  Share2,
  Calendar,
  Mail,
  Check,
  ExternalLink,
  Sparkles,
  ShieldCheck,
  Printer,
} from "lucide-react";
import { motion } from "framer-motion";
import { TiltCard } from "@/components/ui/TiltCard";
import { getResumeDownloadUrl } from "@/lib/utils";
import { getPortfolioTheme } from "./portfolioTheme";

// Social icon helpers
const GithubIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      clipRule="evenodd"
    />
  </svg>
);
const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);
const TwitterXIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

interface PortfolioHero3DProps {
  member: any;
  theme?: string;
  projectsCount?: number;
  onPrintResume?: () => void;
}

export function PortfolioHero3D({
  member,
  theme = "obsidian",
  projectsCount = 0,
  onPrintResume,
}: PortfolioHero3DProps) {
  const [copied, setCopied] = useState(false);
  const [localTime, setLocalTime] = useState("");

  const tokens = getPortfolioTheme(theme);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setLocalTime(
        now.toLocaleTimeString("en-US", {
          timeZone: "Asia/Dhaka",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleCopy = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const availabilityLabel =
    member.availability?.label ||
    (member.availability?.status === "open_to_work"
      ? "Available for New Opportunities"
      : member.availability?.status === "contract"
      ? "Available for Contracts & Consulting"
      : member.availability?.status === "advisory"
      ? "Open to Technical Advisory"
      : "Full-Time Principal Engineer");

  const calendlyUrl = member.contactInfo?.calendlyUrl;
  const hasCover = Boolean(member.coverImage);

  const telemetryStats = [
    { label: "Apps shipped", value: "30+" },
    { label: "REST API latency", value: "−30%" },
    { label: "Query time", value: "−40%" },
    { label: "Manual ops", value: "−25%" },
  ];

  return (
    <section
      id="overview"
      className={`relative pb-12 sm:pb-16 md:pb-24 ${
        hasCover ? "pt-20 sm:pt-24 md:pt-28" : "pt-24 sm:pt-28 md:pt-32"
      }`}
    >
      {/* 16:9 Cover Photo Banner */}
      {hasCover && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative"
        >
          <div
            className={`absolute -inset-2 rounded-3xl bg-gradient-to-r ${tokens.haloGradient} blur-2xl opacity-45 pointer-events-none`}
          />
          <TiltCard
            maxTilt={3}
            glareOpacity={0.12}
            glowColor={tokens.glowRgba}
            hoverLift={false}
            className="w-full"
          >
            <div className="relative aspect-video w-full rounded-2xl sm:rounded-3xl overflow-hidden border border-white/15 bg-neutral-900/80 shadow-[0_24px_64px_-15px_rgba(0,0,0,0.85)] group">
              <img
                src={member.coverImage}
                alt={`${member.name} — 16:9 Cover Banner`}
                className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-700"
              />
              <div className="absolute inset-0 tech-grid opacity-15 pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent pointer-events-none" />
              <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-2xl sm:rounded-3xl pointer-events-none" />
            </div>
          </TiltCard>
        </motion.div>
      )}

      <div
        className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 ${
          hasCover
            ? "-mt-14 sm:-mt-20 lg:-mt-28 px-2 sm:px-6 relative z-20 items-start"
            : "items-center"
        }`}
      >
        {/* 3D Holographic Avatar Stage */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="lg:col-span-5 flex justify-center lg:justify-start"
        >
          <div className="w-full max-w-[340px] sm:max-w-sm relative perspective-2000">
            {/* Animated Spatial Halo */}
            <div
              className={`absolute -inset-3 rounded-3xl bg-gradient-to-r ${tokens.haloGradient} blur-2xl opacity-70 pointer-events-none`}
            />

            {/* Floating Top Badge (inset cleanly on small viewports to prevent overflow) */}
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-3 right-2 sm:-right-3 z-40 px-3 py-1.5 rounded-xl border border-white/25 bg-neutral-950/95 backdrop-blur-md shadow-2xl flex items-center gap-2 pointer-events-none border-glow w-fit"
            >
              <Sparkles
                className="w-3.5 h-3.5 text-amber-300 animate-spin"
                style={{ animationDuration: "8s" }}
              />
              <span className="text-[10px] font-bold text-white uppercase tracking-wider font-mono">
                {member.title ? member.title.split(" ")[0] : "Architect"} Dossier
              </span>
            </motion.div>

            {/* Floating Bottom Badge */}
            <motion.div
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
              className="absolute -bottom-3 left-2 sm:-left-3 z-40 px-3 py-1.5 rounded-xl border border-emerald-500/35 bg-neutral-950/95 backdrop-blur-md shadow-xl flex items-center gap-1.5 pointer-events-none"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[10px] font-mono font-semibold text-emerald-300 tracking-wider uppercase">
                Verified Credentials
              </span>
            </motion.div>

            <TiltCard
              maxTilt={11}
              glareOpacity={0.26}
              glowColor={tokens.glowRgba}
              className="w-full"
            >
              <div className="relative p-3 sm:p-3.5 rounded-3xl bg-neutral-900/75 border border-white/15 backdrop-blur-2xl shadow-[0_24px_64px_-15px_rgba(0,0,0,0.85)] overflow-hidden group">
                {/* Ambient Corner Orbs */}
                <div className="absolute -top-20 -right-20 w-48 h-48 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none group-hover:bg-emerald-500/25 transition-colors duration-500" />
                <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none group-hover:bg-cyan-500/25 transition-colors duration-500" />

                {/* 3D Framed Portrait Viewport */}
                <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-neutral-950 border border-white/15 shadow-inner translate-z-10">
                  <img
                    src={member.avatar || "/assets/images/placeholder.webp"}
                    alt={member.name}
                    className="w-full h-full object-cover md:grayscale md:contrast-125 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                  />

                  {/* Subtle HUD Grid & Gradient Overlay */}
                  <div className="absolute inset-0 tech-grid opacity-20 pointer-events-none" />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/15 to-transparent opacity-75" />

                  {/* Availability Pill inside Frame */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between px-3 py-2 rounded-xl bg-black/80 backdrop-blur-md border border-white/10 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="relative flex h-2.5 w-2.5 shrink-0">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                      </span>
                      <span className="text-[11px] font-mono font-medium text-emerald-300 truncate">
                        {availabilityLabel}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Telemetry Sub-Bar */}
                <div className="pt-3.5 pb-1 px-1.5 flex items-center justify-between gap-2 text-xs text-neutral-400 font-mono">
                  <span className="flex items-center gap-1.5 min-w-0 truncate">
                    <MapPin className={`w-3.5 h-3.5 shrink-0 ${tokens.accentText}`} />
                    <span className="truncate">{member.location || "Global / Remote"}</span>
                  </span>
                  {localTime && (
                    <span className="flex items-center gap-1.5 text-[11px] text-neutral-400 shrink-0 tabular-nums">
                      <Clock className="w-3 h-3 text-neutral-500" />
                      <span>{localTime}</span>
                    </span>
                  )}
                </div>
              </div>
            </TiltCard>
          </div>
        </motion.div>

        {/* Hero Narrative & Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08, ease: "easeOut" }}
          className={`lg:col-span-7 space-y-6 text-left ${hasCover ? "lg:pt-32" : ""}`}
        >
          {/* Status & Handle Pill */}
          <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full border border-cyan-300/20 bg-cyan-300/[0.06] backdrop-blur-md font-mono text-[11px] sm:text-xs text-neutral-300 max-w-full">
            <span className={`w-2 h-2 rounded-full ${tokens.accentDot} animate-pulse shrink-0`} />
            <span className="font-semibold text-white">/p/{member.slug}</span>
            <span className="text-neutral-600 hidden sm:inline">|</span>
            <span className="text-cyan-100 hidden sm:inline">Open to Forward Deployed &amp; Full-Stack Roles / Contracts</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight text-chrome leading-[1.05]">
              {member.name}
            </h1>
            <p className={`text-lg sm:text-2xl font-medium ${tokens.accentTextSoft}`}>
              {member.title}
            </p>
          </div>

          <p className="text-sm sm:text-base text-neutral-300/90 leading-relaxed font-light max-w-2xl">
            {member.tagline || member.bio}
          </p>

          {/* Verified Portfolio Telemetry Strip */}
          {telemetryStats.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 pt-1">
              {telemetryStats.map((stat) => (
                <div
                  key={stat.label}
                  className="px-3.5 py-2.5 rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md flex flex-col justify-between"
                >
                  <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                    {stat.label}
                  </span>
                  <span className="text-lg sm:text-xl font-black font-mono text-white mt-0.5 tabular-nums">
                    {stat.value}
                  </span>
                </div>
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] font-mono uppercase tracking-wider text-slate-400">
            <span>{member.skills?.length || 0} verified skills</span><span>{projectsCount} project records</span><span>{member.experience?.length || 0} roles</span>
          </div>

          {/* Social Profiles & Quick Share */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
            {member.socialLinks?.github && (
              <a
                href={member.socialLinks.github}
                target="_blank"
                rel="noreferrer"
                className="w-11 h-11 rounded-xl border border-white/10 bg-white/[0.04] flex items-center justify-center text-neutral-300 hover:text-white hover:border-white/30 hover:bg-white/[0.08] transition-all"
                aria-label="GitHub Profile"
              >
                <GithubIcon className="w-4 h-4" />
              </a>
            )}
            {member.socialLinks?.linkedin && (
              <a
                href={member.socialLinks.linkedin}
                target="_blank"
                rel="noreferrer"
                className="w-11 h-11 rounded-xl border border-white/10 bg-white/[0.04] flex items-center justify-center text-neutral-300 hover:text-white hover:border-white/30 hover:bg-white/[0.08] transition-all"
                aria-label="LinkedIn Profile"
              >
                <LinkedinIcon className="w-4 h-4" />
              </a>
            )}
            {member.socialLinks?.twitter && (
              <a
                href={member.socialLinks.twitter}
                target="_blank"
                rel="noreferrer"
                className="w-11 h-11 rounded-xl border border-white/10 bg-white/[0.04] flex items-center justify-center text-neutral-300 hover:text-white hover:border-white/30 hover:bg-white/[0.08] transition-all"
                aria-label="Twitter/X Profile"
              >
                <TwitterXIcon className="w-4 h-4" />
              </a>
            )}
            {member.socialLinks?.website && (
              <a
                href={member.socialLinks.website}
                target="_blank"
                rel="noreferrer"
                className="w-11 h-11 rounded-xl border border-white/10 bg-white/[0.04] flex items-center justify-center text-neutral-300 hover:text-white hover:border-white/30 hover:bg-white/[0.08] transition-all"
                aria-label="Personal Website"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            )}

            <button
              type="button"
              onClick={handleCopy}
              className="px-4 h-11 rounded-xl border border-white/10 bg-white/[0.04] flex items-center gap-2 text-xs font-mono text-neutral-300 hover:text-white hover:border-white/30 hover:bg-white/[0.08] transition-all"
              title="Copy public portfolio link"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400 font-bold">Copied!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share Link</span>
                </>
              )}
            </button>
          </div>

          {/* Primary Action CTAs (Full width on small mobile for effortless touch) */}
          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                const downloadUrl = getResumeDownloadUrl(member.resumeUrl);
                if (downloadUrl) {
                  const link = document.createElement("a");
                  link.href = downloadUrl;
                  link.target = "_blank";
                  link.rel = "noopener noreferrer";
                  link.download = `${(member.name || "Resume").replace(/\s+/g, "_")}_Resume.pdf`;
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                } else if (onPrintResume) {
                  onPrintResume();
                } else {
                  window.print();
                }
              }}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-white text-black font-mono text-xs font-bold uppercase tracking-wider hover:bg-neutral-200 transition-all btn-shimmer btn-glow"
              title={member.resumeUrl ? "Download PDF Resume" : "Print ATS Resume"}
            >
              <Download className="w-4 h-4" />
              <span>Download Resume / CV</span>
            </button>

            <button
              type="button"
              onClick={() => { if (onPrintResume) onPrintResume(); else window.print(); }}
              className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl border border-white/15 bg-white/[0.04] text-neutral-300 font-mono text-xs hover:text-white hover:border-white/30 transition-all"
              title="Print clean ATS formatted resume"
            >
              <Printer className="w-3.5 h-3.5" /><span>ATS Print</span>
            </button>

            <a
              href="#contact"
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl border border-white/20 bg-neutral-900/70 text-white font-mono text-xs font-bold uppercase tracking-wider hover:border-white/40 hover:bg-white/[0.08] transition-all btn-glow-outline"
            >
              <Mail className={`w-4 h-4 ${tokens.accentText}`} />
              <span>Contact Direct</span>
            </a>
            {calendlyUrl && <a href={calendlyUrl} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl border border-white/15 bg-white/[0.03] text-neutral-300 font-mono text-xs hover:text-white hover:border-white/30 transition-all"><Calendar className={`w-3.5 h-3.5 ${tokens.accentText}`} /><span>Book a Call</span></a>}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
