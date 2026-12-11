"use client";

import React from "react";
import { Briefcase, GraduationCap, Award, ExternalLink, Calendar } from "lucide-react";
import { motion } from "framer-motion";
import { TiltCard } from "@/components/ui/TiltCard";
import { getPortfolioTheme } from "./portfolioTheme";

interface ExperienceItem {
  company: string;
  role: string;
  period: string;
  description: string;
}

interface EducationItem {
  degree: string;
  institution: string;
  year: string;
}

interface CertificationItem {
  name: string;
  issuer: string;
  year: string;
  credentialUrl?: string;
}

interface CareerTimelineProps {
  experience?: ExperienceItem[];
  education?: EducationItem[];
  certifications?: CertificationItem[];
  achievements?: string[];
  theme?: string;
}

export function CareerTimeline({
  experience = [],
  education = [],
  certifications = [],
  achievements = [],
  theme = "obsidian",
}: CareerTimelineProps) {
  const tokens = getPortfolioTheme(theme);

  const hasEducation = education.length > 0;
  const hasCertifications = certifications.length > 0;
  const hasAnyCareerContent =
    experience.length > 0 || hasEducation || hasCertifications || achievements.length > 0;

  if (!hasAnyCareerContent) {
    return null;
  }

  return (
    <section id="experience" className="space-y-14 sm:space-y-16 pt-14 sm:pt-16 border-t border-white/10 scroll-mt-24">
      {/* Experience Timeline */}
      {experience.length > 0 && (
        <div className="space-y-8">
          <div className="space-y-2">
            <span
              className={`text-xs font-mono tracking-widest ${tokens.accentText} uppercase font-semibold flex items-center gap-2`}
            >
              <Briefcase className="w-4 h-4" />
              <span>// Professional History</span>
            </span>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-chrome">
              Work Experience &amp; Career Trajectory
            </h2>
          </div>

          <div className="relative border-l border-white/15 ml-2.5 sm:ml-4 pl-5 sm:pl-8 space-y-6 sm:space-y-8">
            {experience.map((exp, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.25) }}
                className="relative group"
              >
                {/* Glowing Timeline Node */}
                <div
                  className={`absolute -left-[27px] sm:-left-[39px] top-6 w-3.5 h-3.5 rounded-full bg-neutral-950 border-2 ${idx === 0 ? "border-emerald-400" : tokens.accentBorder} group-hover:scale-125 transition-all z-10 flex items-center justify-center`}
                >
                  <div className={`w-1.5 h-1.5 rounded-full ${idx === 0 ? "bg-emerald-400" : tokens.accentDot}`} />
                </div>

                <TiltCard maxTilt={5} glareOpacity={0.14} glowColor={tokens.glowRgba}>
                  <div className="h-full p-5 sm:p-7 rounded-2xl border border-white/10 bg-neutral-950/65 backdrop-blur-xl hover:border-white/25 transition-all space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-neutral-100 transition-colors">
                          {exp.role}
                        </h3>
                        <p className={`text-xs sm:text-sm font-mono ${tokens.accentTextSoft}`}>
                          {exp.company}
                        </p>
                        {idx === 0 && <span className="mt-2 inline-flex rounded-full border border-emerald-400/25 bg-emerald-400/[0.07] px-2 py-0.5 text-[9px] font-mono uppercase tracking-widest text-emerald-300">Latest role</span>}
                      </div>
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] sm:text-xs text-neutral-300 bg-white/[0.04] px-3 py-1.5 rounded-lg border border-white/10 self-start sm:self-auto shrink-0">
                        <Calendar className={`w-3 h-3 ${tokens.accentText}`} />
                        <span>{exp.period}</span>
                      </span>
                    </div>

                    {exp.description && (
                      <p className="text-xs sm:text-sm text-neutral-300/90 leading-relaxed font-light whitespace-pre-line pt-1">
                        {exp.description}
                      </p>
                    )}
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Education & Certifications Grid (adaptive 1 or 2 columns) */}
      {(hasEducation || hasCertifications) && (
        <div
          className={`grid grid-cols-1 ${
            hasEducation && hasCertifications ? "lg:grid-cols-2" : ""
          } gap-8 sm:gap-10`}
        >
          {/* Education */}
          {hasEducation && (
            <div className="space-y-5 sm:space-y-6">
              <div className="space-y-1">
                <span className="text-xs font-mono tracking-widest text-neutral-400 uppercase font-semibold flex items-center gap-2">
                  <GraduationCap className={`w-4 h-4 ${tokens.accentText}`} />
                  <span>// Academic Credentials</span>
                </span>
                <h3 className="text-2xl font-bold text-white">Education</h3>
              </div>

              <div className="space-y-4">
                {education.map((edu, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.2) }}
                  >
                    <TiltCard maxTilt={6} glareOpacity={0.14} glowColor={tokens.glowRgba}>
                      <div className="h-full p-5 sm:p-6 rounded-2xl border border-white/10 bg-neutral-950/65 backdrop-blur-xl hover:border-white/25 transition-all space-y-2">
                        <div className="flex flex-wrap justify-between items-start gap-2">
                          <h4 className="text-sm sm:text-base font-bold text-white flex-1 min-w-[180px]">
                            {edu.degree}
                          </h4>
                          <span
                            className={`font-mono text-xs ${tokens.accentText} ${tokens.accentBgSubtle} border ${tokens.accentBorder} px-2.5 py-0.5 rounded-lg shrink-0`}
                          >
                            {edu.year}
                          </span>
                        </div>
                        <p className="text-xs font-mono text-neutral-400">{edu.institution}</p>
                      </div>
                    </TiltCard>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Certifications (Strictly ordered as saved in dashboard) */}
          {hasCertifications && (
            <div className="space-y-5 sm:space-y-6">
              <div className="space-y-1">
                <span className="text-xs font-mono tracking-widest text-neutral-400 uppercase font-semibold flex items-center gap-2">
                  <Award className="w-4 h-4 text-emerald-400" />
                  <span>// Verified Accreditations</span>
                </span>
                <h3 className="text-2xl font-bold text-white">Certifications</h3>
              </div>

              <div className="space-y-4">
                {certifications.map((cert, idx) => (
                  <motion.div
                    key={`${cert.name}-${idx}`}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.2) }}
                  >
                    <TiltCard maxTilt={6} glareOpacity={0.14} glowColor="rgba(52, 211, 153, 0.22)">
                      <div className="h-full p-5 sm:p-6 rounded-2xl border border-white/10 bg-neutral-950/65 backdrop-blur-xl hover:border-emerald-400/30 transition-all flex items-center justify-between gap-4">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <span className="px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/25 font-mono text-[10px] font-bold text-emerald-300 shrink-0 mt-0.5 tabular-nums">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <div className="space-y-1 min-w-0">
                            <h4 className="text-sm sm:text-base font-bold text-white leading-snug">
                              {cert.name}
                            </h4>
                            <p className="text-xs font-mono text-neutral-400">
                              {cert.issuer} &bull; {cert.year}
                            </p>
                          </div>
                        </div>

                        {cert.credentialUrl && (
                          <a
                            href={cert.credentialUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2.5 rounded-xl border border-white/10 hover:border-white/30 hover:bg-white/5 text-neutral-300 hover:text-white transition-all shrink-0"
                            title="Verify Credential"
                            aria-label={`Verify ${cert.name}`}
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </TiltCard>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Verified Milestones / Honors */}
      {achievements.length > 0 && (
        <div className="p-5 sm:p-8 rounded-3xl border border-white/10 bg-neutral-950/75 backdrop-blur-xl space-y-5">
          <h3 className="text-base sm:text-lg font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Notable Engineering Honors &amp; Milestones</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {achievements.map((ach, idx) => (
              <TiltCard key={idx} maxTilt={5} glareOpacity={0.12} glowColor="rgba(52, 211, 153, 0.2)">
                <div className="h-full p-4 rounded-xl border border-white/10 bg-white/[0.02] text-xs sm:text-sm text-neutral-300 flex items-start gap-3 hover:border-emerald-500/30 transition-all">
                  <span className="text-emerald-400 font-bold mt-0.5">&bull;</span>
                  <span className="leading-relaxed">{ach}</span>
                </div>
              </TiltCard>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
