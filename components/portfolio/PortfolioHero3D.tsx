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
  ShieldCheck,
  Printer,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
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

function inferTimeZone(location?: string): string | undefined {
  const loc = (location || "").toLowerCase();
  if (/dhaka|bangladesh|gazipur/.test(loc)) return "Asia/Dhaka";
  if (/london|uk|united kingdom/.test(loc)) return "Europe/London";
  if (/dublin|ireland/.test(loc)) return "Europe/Dublin";
  if (/sydney|melbourne|australia/.test(loc)) return "Australia/Sydney";
  if (/san francisco|los angeles|pst|pacific/.test(loc)) return "America/Los_Angeles";
  if (/new york|est|boston/.test(loc)) return "America/New_York";
  if (/dubai|uae/.test(loc)) return "Asia/Dubai";
  if (/singapore/.test(loc)) return "Asia/Singapore";
  return undefined;
}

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
  const [bioExpanded, setBioExpanded] = useState(false);

  const tokens = getPortfolioTheme(theme);

  useEffect(() => {
    const tz = inferTimeZone(member.location);
    const updateClock = () => {
      const now = new Date();
      try {
        setLocalTime(
          now.toLocaleTimeString("en-US", {
            ...(tz ? { timeZone: tz } : {}),
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })
        );
      } catch {
        setLocalTime(
          now.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })
        );
      }
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, [member.location]);

  const handleCopy = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleResumeDownload = () => {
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
  const hasDistinctBio = Boolean(
    member.bio && member.tagline && member.bio.trim() !== member.tagline.trim()
  );

  const customImpactStats = Array.isArray(member.impactStats)
    ? member.impactStats.filter((s: any) => s?.label && s?.value)
    : [];

  const fallbackStats = [
    { label: "Projects", value: String(projectsCount).padStart(2, "0") },
    { label: "Core Skills", value: String(member.skills?.length || 0).padStart(2, "0") },
    { label: "Experience", value: String(member.experience?.length || 0).padStart(2, "0") },
    { label: "Certifications", value: String(member.certifications?.length || 0).padStart(2, "0") },
  ].filter((stat) => Number(stat.value) > 0);

  const telemetryStats = customImpactStats.length > 0 ? customImpactStats : fallbackStats;

  return (
    <section id="overview" className="relative pt-20 pb-8 sm:pt-24 sm:pb-12 md:pt-28 md:pb-16">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative"
      >
        {/* Outer Ambient Spatial Halo */}
        <div
          className={`absolute -inset-2 sm:-inset-3 rounded-[2rem] bg-gradient-to-r ${tokens.haloGradient} blur-2xl opacity-45 pointer-events-none`}
        />

        {/* Unified Facebook / LinkedIn Style Profile Card */}
        <div className="relative rounded-2xl sm:rounded-3xl border border-white/15 bg-neutral-950/80 backdrop-blur-2xl shadow-[0_24px_80px_-20px_rgba(0,0,0,0.9)] overflow-hidden">
          {/* 1. Top Cover Photo Banner */}
          {hasCover ? (
            <div className="relative aspect-video w-full bg-neutral-900 overflow-hidden group">
              <img
                src={member.coverImage}
                alt={`${member.name} cover photo`}
                className="w-full h-full object-cover object-center group-hover:scale-[1.015] transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-black/20 pointer-events-none" />
              <div className="absolute inset-0 tech-grid opacity-15 pointer-events-none" />

              <div className="absolute top-3 right-3 sm:top-5 sm:right-5 px-3 py-1.5 rounded-full bg-black/65 backdrop-blur-md border border-white/15 flex items-center gap-1.5 text-[10px] sm:text-[11px] font-mono text-emerald-300">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Verified Dossier</span>
              </div>
            </div>
          ) : (
            <div className="relative h-32 sm:h-44 md:h-52 w-full bg-neutral-900/90 overflow-hidden">
              <div
                className={`absolute inset-0 bg-gradient-to-br ${tokens.haloGradient} opacity-60`}
              />
              <div className="absolute inset-0 tech-grid opacity-30" />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/30 to-transparent" />
              <div className="absolute top-4 right-4 sm:top-5 sm:right-5 px-3 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15 flex items-center gap-1.5 text-[10px] sm:text-[11px] font-mono text-emerald-300">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Verified Dossier</span>
              </div>
            </div>
          )}

          {/* 2. Profile Identity & Action Bar (Overlapping Cover Seam) */}
          <div className="px-4 sm:px-8 lg:px-10 pb-6 sm:pb-8 relative z-20">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 -mt-14 sm:-mt-20 md:-mt-24">
              {/* Left: Circular 3D Portrait + Name & Title */}
              <div className="flex flex-col sm:flex-row sm:items-end gap-4 sm:gap-6 min-w-0">
                <div className="relative shrink-0 self-start">
                  <TiltCard
                    maxTilt={12}
                    glareOpacity={0.25}
                    glowColor={tokens.glowRgba}
                    roundedClassName="rounded-full"
                    className="w-28 h-28 sm:w-36 sm:h-36 md:w-44 md:h-44 rounded-full"
                  >
                    <div className="w-full h-full rounded-full p-1 sm:p-1.5 bg-neutral-950 ring-2 ring-white/25 shadow-[0_16px_40px_rgba(0,0,0,0.85)] overflow-hidden group">
                      <div className="w-full h-full rounded-full overflow-hidden bg-neutral-900 relative">
                        <img
                          src={member.avatar || "/assets/images/placeholder.webp"}
                          alt={member.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    </div>
                  </TiltCard>

                  {/* Live Emerald Status Dot */}
                  <span
                    title={availabilityLabel}
                    className="absolute bottom-1.5 right-1.5 sm:bottom-2.5 sm:right-2.5 flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full bg-neutral-950 ring-2 ring-neutral-950"
                  >
                    <span className="animate-ping absolute inline-flex h-3.5 w-3.5 rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-3.5 w-3.5 sm:h-4 sm:w-4 bg-emerald-500" />
                  </span>
                </div>

                {/* Name, Handle & Role */}
                <div className="space-y-1.5 sm:pb-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-white/15 bg-white/[0.06] font-mono text-[11px] text-neutral-200">
                      <span className={`w-1.5 h-1.5 rounded-full ${tokens.accentDot} animate-pulse`} />
                      <span>/p/{member.slug}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 font-mono text-[11px] text-emerald-300">
                      {availabilityLabel}
                    </span>
                  </div>

                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-chrome leading-[1.08] break-words">
                    {member.name}
                  </h1>
                  <p className={`text-base sm:text-lg lg:text-xl font-medium ${tokens.accentTextSoft}`}>
                    {member.title}
                  </p>
                </div>
              </div>

              {/* Right: Primary Profile Action Buttons */}
              <div className="flex flex-col sm:flex-row lg:flex-nowrap items-stretch sm:items-center gap-2.5 shrink-0 lg:pb-1">
                <button
                  type="button"
                  onClick={handleResumeDownload}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-black font-mono text-xs font-bold uppercase tracking-wider hover:bg-neutral-200 transition-all btn-shimmer btn-glow whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                  title={member.resumeUrl ? "Download PDF Resume" : "Print ATS Resume"}
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>Resume / CV</span>
                </button>

                {member.resumeUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      if (onPrintResume) onPrintResume();
                      else window.print();
                    }}
                    className="inline-flex items-center justify-center gap-2 px-3.5 py-3 rounded-xl border border-white/15 bg-white/[0.04] text-neutral-300 font-mono text-xs hover:text-white hover:border-white/30 transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                    title="Print clean ATS formatted resume"
                  >
                    <Printer className="w-3.5 h-3.5 shrink-0" />
                    <span>ATS</span>
                  </button>
                )}

                {calendlyUrl ? (
                  <a
                    href={calendlyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-white/20 bg-neutral-900/80 text-white font-mono text-xs font-bold uppercase tracking-wider hover:border-white/40 hover:bg-white/[0.08] transition-all btn-glow-outline whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                  >
                    <Calendar className={`w-4 h-4 shrink-0 ${tokens.accentText}`} />
                    <span>Book a Call</span>
                  </a>
                ) : (
                  <a
                    href="#contact"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-white/20 bg-neutral-900/80 text-white font-mono text-xs font-bold uppercase tracking-wider hover:border-white/40 hover:bg-white/[0.08] transition-all btn-glow-outline whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                  >
                    <Mail className={`w-4 h-4 shrink-0 ${tokens.accentText}`} />
                    <span>Contact</span>
                  </a>
                )}
              </div>
            </div>

            {/* 3. Bio, Location Telemetry & Social Links */}
            <div className="mt-6 pt-6 border-t border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-3.5">
                <p className="text-sm sm:text-base text-neutral-200/95 leading-relaxed font-light max-w-2xl">
                  {member.tagline || member.bio}
                </p>

                {hasDistinctBio && (
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => setBioExpanded((open) => !open)}
                      aria-expanded={bioExpanded}
                      className={`inline-flex items-center gap-1.5 text-xs font-mono ${tokens.accentText} hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded`}
                    >
                      <span>{bioExpanded ? "Hide full engineering bio" : "Read full engineering bio"}</span>
                      {bioExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>

                    <AnimatePresence initial={false}>
                      {bioExpanded && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.22 }}
                          className="text-xs sm:text-sm text-neutral-400 leading-relaxed font-light overflow-hidden max-w-2xl"
                        >
                          {member.bio}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-neutral-400 font-mono pt-1">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className={`w-3.5 h-3.5 shrink-0 ${tokens.accentText}`} />
                    <span>{member.location || "Global / Remote"}</span>
                  </span>
                  {localTime && (
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                      <span>{localTime}</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Right Column: Social Profiles & Quick Share */}
              <div className="lg:col-span-5 flex flex-col lg:items-end justify-between gap-3.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  {member.socialLinks?.github && (
                    <a
                      href={member.socialLinks.github}
                      target="_blank"
                      rel="noreferrer"
                      className="w-10 h-10 rounded-xl border border-white/10 bg-white/[0.04] flex items-center justify-center text-neutral-300 hover:text-white hover:border-white/30 hover:bg-white/[0.08] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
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
                      className="w-10 h-10 rounded-xl border border-white/10 bg-white/[0.04] flex items-center justify-center text-neutral-300 hover:text-white hover:border-white/30 hover:bg-white/[0.08] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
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
                      className="w-10 h-10 rounded-xl border border-white/10 bg-white/[0.04] flex items-center justify-center text-neutral-300 hover:text-white hover:border-white/30 hover:bg-white/[0.08] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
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
                      className="w-10 h-10 rounded-xl border border-white/10 bg-white/[0.04] flex items-center justify-center text-neutral-300 hover:text-white hover:border-white/30 hover:bg-white/[0.08] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                      aria-label="Personal Website"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={handleCopy}
                    className="px-3.5 h-10 rounded-xl border border-white/10 bg-white/[0.04] flex items-center gap-2 text-xs font-mono text-neutral-300 hover:text-white hover:border-white/30 hover:bg-white/[0.08] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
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
                        <span>Share</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  <span>{member.skills?.length || 0} verified skills</span>
                  <span>{projectsCount} project records</span>
                  <span>{member.experience?.length || 0} roles</span>
                </div>
              </div>
            </div>

            {/* 4. Impact Metrics Bar */}
            {telemetryStats.length > 0 && (
              <div
                className={`mt-6 grid grid-cols-2 ${
                  telemetryStats.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-4"
                } gap-2.5 sm:gap-3`}
              >
                {telemetryStats.map((stat: any, idx: number) => (
                  <div
                    key={`${stat.label}-${idx}`}
                    className="px-3.5 py-2.5 rounded-2xl border border-white/10 bg-white/[0.03] flex flex-col justify-between hover:border-white/20 transition-colors"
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
          </div>
        </div>
      </motion.div>
    </section>
  );
}
