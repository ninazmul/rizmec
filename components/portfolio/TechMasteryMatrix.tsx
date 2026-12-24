"use client";

import React, { useState, useMemo } from "react";
import { Cpu, Sparkles, Search, X } from "lucide-react";
import { motion } from "framer-motion";
import { TiltCard } from "@/components/ui/TiltCard";
import { getPortfolioTheme } from "./portfolioTheme";

interface SkillItem {
  name: string;
  level: number;
  category?: string;
}

interface TechMasteryMatrixProps {
  skills: SkillItem[];
  technologies: string[];
  theme?: string;
}

const SKILL_GROUPS = ["ALL", "CORE", "ARCHITECTURE", "AI & DATA", "BACKEND", "CLOUD & DEVOPS", "FRONTEND", "LANGUAGES"];
function getSkillGroup(skill: SkillItem) {
  const source = `${skill.category || ""} ${skill.name}`.toLowerCase();
  if (/architect|system design|distributed|rbac|erp|lms|cms/.test(source)) return "ARCHITECTURE";
  if (/ai|rag|llm|machine learning|data|n8n|make\.com/.test(source)) return "AI & DATA";
  if (/cloud|devops|docker|linux|aws|vps|coolify|ci\/cd/.test(source)) return "CLOUD & DEVOPS";
  if (/frontend|front-end|react|next|css|tailwind|ui\/ux/.test(source)) return "FRONTEND";
  if (/backend|back-end|api|node|express|database|mongodb|sql/.test(source)) return "BACKEND";
  if (/language|javascript|typescript|python|java|c\+\+|php/.test(source)) return "LANGUAGES";
  return "CORE";
}

export function TechMasteryMatrix({
  skills = [],
  technologies = [],
  theme = "obsidian",
}: TechMasteryMatrixProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const tokens = getPortfolioTheme(theme);

  const categories = SKILL_GROUPS;

  const filteredSkills = useMemo(() => {
    return skills.filter((skill) => {
      const matchesCategory =
        selectedCategory === "ALL" || getSkillGroup(skill) === selectedCategory;
      const matchesSearch =
        !searchQuery || skill.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [skills, selectedCategory, searchQuery]);

  const filteredTechnologies = useMemo(() => {
    if (!searchQuery) return technologies;
    return technologies.filter((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [technologies, searchQuery]);

  const getProficiencyLabel = (level: number) => {
    if (level >= 90) return "Master / Lead";
    if (level >= 80) return "Advanced";
    if (level >= 70) return "Proficient";
    return "Competent";
  };

  if (skills.length === 0 && technologies.length === 0) {
    return null;
  }

  return (
    <section id="skills" className="space-y-8 sm:space-y-10 pt-14 sm:pt-16 border-t border-white/10 scroll-mt-24">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div className="space-y-2">
          <span
            className={`text-xs font-mono tracking-widest ${tokens.accentText} uppercase font-semibold flex items-center gap-2`}
          >
            <Cpu className="w-4 h-4" />
            <span>// Core Competencies</span>
          </span>
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-chrome">
            Technology Mastery &amp; Specializations
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 font-light max-w-xl">
            Verified algorithmic proficiency, architectural systems mastery, and modern engineering stack.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter skills & tech..."
            aria-label="Filter skills and technologies"
            className="w-full pl-10 pr-9 py-2.5 bg-neutral-900/80 border border-white/10 rounded-xl text-sm sm:text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-white/30 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear filter"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Category Pills (horizontally scrollable on small mobile) */}
      {categories.length > 2 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`relative px-3.5 py-2 rounded-xl text-xs font-mono uppercase tracking-wider whitespace-nowrap transition-colors shrink-0 ${
                  isSelected ? "text-black font-bold" : "text-neutral-400 hover:text-white bg-white/[0.04] border border-white/10"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="skillsCategoryPill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-white shadow-md shadow-white/10 -z-10"
                  />
                )}
                {cat}
              </button>
            );
          })}
        </div>
      )}

      {/* Skills Matrix Grid */}
      {skills.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {filteredSkills.map((skill, index) => {
            const clampedLevel = Math.max(10, Math.min(100, skill.level));
            return (
              <motion.div
                key={`${skill.name}-${index}`}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.24) }}
              >
                <TiltCard
                  maxTilt={7}
                  glareOpacity={0.14}
                  glowColor={tokens.glowRgba}
                  className="w-full h-full"
                >
                  <div className="h-full p-5 rounded-2xl border border-white/10 bg-neutral-950/65 backdrop-blur-xl hover:border-white/25 transition-all space-y-3 group">
                    <div className="flex items-center justify-between gap-3">
                      <div className="space-y-0.5 min-w-0">
                        <span className="text-sm font-bold text-white group-hover:text-neutral-100 transition-colors block truncate">
                          {skill.name}
                        </span>
                        <span className="mt-1 inline-flex rounded-md border border-cyan-300/15 bg-cyan-300/[0.05] px-1.5 py-0.5 text-[9px] font-mono uppercase tracking-wider text-cyan-100/75">{skill.category || getSkillGroup(skill)} · production systems</span>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-sm font-mono font-bold text-white tabular-nums">
                          {skill.level}%
                        </span>
                        <span className={`block text-[10px] font-mono ${tokens.accentText}`}>
                          {getProficiencyLabel(skill.level)}
                        </span>
                      </div>
                    </div>

                    {/* Animated Proficiency Meter */}
                    <div className="w-full h-2.5 bg-white/[0.04] rounded-full overflow-hidden p-0.5 border border-white/10">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${clampedLevel}%` }}
                        viewport={{ once: true, amount: 0.4 }}
                        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
                        className={`h-full bg-gradient-to-r ${tokens.progressGradient} rounded-full shadow-sm`}
                      />
                    </div>
                  </div>
                </TiltCard>
              </motion.div>
            );
          })}

          {filteredSkills.length === 0 && (
            <div className="col-span-full py-12 text-center text-neutral-500 font-mono text-xs border border-dashed border-white/10 rounded-2xl">
              No matching skills found.
            </div>
          )}
        </div>
      )}

      {/* Technology Competency Cloud */}
      {filteredTechnologies.length > 0 && (
        <TiltCard maxTilt={4} glareOpacity={0.12} glowColor={tokens.glowRgba} className="w-full">
          <div className="p-5 sm:p-8 rounded-2xl border border-white/10 bg-neutral-950/70 backdrop-blur-xl space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono text-neutral-400 uppercase tracking-wider">
              <Sparkles className={`w-4 h-4 ${tokens.accentText}`} />
              <span>Technology Competencies &amp; Ecosystem</span>
            </div>

            <div className="flex flex-wrap gap-2 sm:gap-2.5">
              {filteredTechnologies.map((tech, idx) => {
                const isActive = searchQuery.toLowerCase() === tech.toLowerCase();
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSearchQuery(isActive ? "" : tech);
                      setSelectedCategory("ALL");
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-mono border transition-all cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300 ${
                      isActive
                        ? "bg-white text-black border-white font-bold shadow-md"
                        : `bg-white/[0.04] text-neutral-200 border-white/10 ${tokens.accentBorderHover} hover:bg-white/[0.08] hover:text-white hover:-translate-y-0.5`
                    }`}
                  >
                    {tech}
                  </button>
                );
              })}
            </div>
          </div>
        </TiltCard>
      )}
    </section>
  );
}
