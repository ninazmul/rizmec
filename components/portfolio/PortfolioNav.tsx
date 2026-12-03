"use client";

import React, { useState, useEffect, useRef } from "react";
import { Download, Palette, Menu, X, Check } from "lucide-react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { getResumeDownloadUrl } from "@/lib/utils";
import { getPortfolioTheme, PORTFOLIO_THEMES, PortfolioThemeKey } from "./portfolioTheme";

interface PortfolioNavProps {
  name: string;
  activeTheme: string;
  onThemeChange: (theme: string) => void;
  onPrintResume?: () => void;
  resumeUrl?: string;
}

const NAV_ITEMS = [
  { id: "overview", label: "Overview", mobileLabel: "Overview" },
  { id: "skills", label: "Skills", mobileLabel: "Skills & Mastery" },
  { id: "projects", label: "Projects", mobileLabel: "Showcase Projects" },
  { id: "experience", label: "Experience", mobileLabel: "Career History" },
  { id: "contact", label: "Contact", mobileLabel: "Direct Contact" },
];

export function PortfolioNav({
  name,
  activeTheme,
  onThemeChange,
  onPrintResume,
  resumeUrl,
}: PortfolioNavProps) {
  const [scrolled, setScrolled] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");
  const paletteRef = useRef<HTMLDivElement>(null);

  const tokens = getPortfolioTheme(activeTheme);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Track active section in viewport
  useEffect(() => {
    if (typeof window === "undefined") return;
    const sectionIds = NAV_ITEMS.map((i) => i.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0 && visible[0].target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.1, 0.3, 0.6],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Close theme dropdown when clicking outside
  useEffect(() => {
    if (!paletteOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (paletteRef.current && !paletteRef.current.contains(event.target as Node)) {
        setPaletteOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [paletteOpen]);

  const initials = name
    ? name
        .split(" ")
        .filter(Boolean)
        .map((p) => p[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "DEV";

  const handleResumeAction = () => {
    const downloadUrl = getResumeDownloadUrl(resumeUrl);
    if (downloadUrl) {
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.download = `${(name || "Resume").replace(/\s+/g, "_")}_Resume.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else if (onPrintResume) {
      onPrintResume();
    } else {
      window.print();
    }
  };

  const themeList = Object.values(PORTFOLIO_THEMES);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "py-2.5 sm:py-3" : "py-4 sm:py-5"
      }`}
    >
      {/* Top Scroll Progress Telemetry Hairline */}
      <motion.div
        style={{ scaleX }}
        className={`fixed top-0 left-0 right-0 h-[2px] origin-left bg-gradient-to-r ${tokens.progressGradient} z-50 pointer-events-none`}
      />

      <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8">
        <div
          className={`flex items-center justify-between rounded-2xl px-3 sm:px-4 py-2 transition-all duration-300 ${
            scrolled || mobileMenuOpen
              ? "bg-neutral-950/85 backdrop-blur-2xl border border-white/15 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.75)]"
              : "bg-neutral-950/45 backdrop-blur-xl border border-white/10"
          }`}
        >
          {/* Monogram / Brand */}
          <a href="#overview" className="flex items-center gap-2.5 group min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white text-black font-mono font-black flex items-center justify-center text-xs sm:text-sm shadow-md group-hover:scale-105 transition-transform shrink-0">
              {initials}
            </div>
            <span className="font-bold text-sm tracking-tight text-white group-hover:text-neutral-200 transition-colors truncate max-w-[140px] sm:max-w-[200px]">
              {name}
            </span>
          </a>

          {/* Center Floating Pill Nav Anchors */}
          <nav
            aria-label="Portfolio sections"
            className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-white/[0.03] border border-white/[0.07] text-[11px] font-mono uppercase tracking-wider"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => setActiveSection(item.id)}
                  className={`relative px-3 py-1.5 rounded-lg transition-colors ${
                    isActive ? "text-white font-semibold" : "text-neutral-400 hover:text-neutral-200"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="portfolioNavActivePill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-lg bg-white/10 border border-white/15 -z-10"
                    />
                  )}
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Right Actions: Theme & Resume */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Theme Switcher */}
            <div className="relative" ref={paletteRef}>
              <button
                type="button"
                onClick={() => setPaletteOpen((open) => !open)}
                aria-expanded={paletteOpen}
                aria-label="Change 3D Theme Preset"
                className="h-9 px-2.5 rounded-xl border border-white/10 bg-white/[0.04] text-neutral-300 hover:text-white hover:border-white/25 transition-all flex items-center gap-1.5 text-xs font-mono"
                title="Change 3D Theme Preset"
              >
                <Palette className={`w-3.5 h-3.5 ${tokens.accentText}`} />
                <span className="hidden lg:inline text-[11px]">{tokens.label}</span>
              </button>

              <AnimatePresence>
                {paletteOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 mt-2 w-48 p-2 rounded-2xl bg-neutral-950/95 backdrop-blur-2xl border border-white/15 shadow-2xl space-y-1 z-50"
                  >
                    <div className="px-2.5 py-1 text-[10px] font-mono text-neutral-400 uppercase tracking-wider">
                      3D Theme Preset
                    </div>
                    {themeList.map((t) => (
                      <button
                        key={t.key}
                        type="button"
                        onClick={() => {
                          onThemeChange(t.key as PortfolioThemeKey);
                          setPaletteOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-mono transition-colors ${
                          activeTheme === t.key
                            ? "bg-white/10 text-white font-bold"
                            : "text-neutral-400 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-full ${t.swatchClass}`} />
                          <span>{t.label}</span>
                        </span>
                        {activeTheme === t.key && <Check className={`w-3.5 h-3.5 ${tokens.accentText}`} />}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Download Resume / Print Button */}
            <button
              type="button"
              onClick={handleResumeAction}
              className="hidden sm:inline-flex h-9 items-center gap-2 px-4 rounded-xl bg-white text-black font-mono text-xs font-bold uppercase tracking-wider hover:bg-neutral-200 transition-all shadow-md btn-shimmer"
              title={resumeUrl ? "Download PDF Resume" : "Print Resume"}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Resume</span>
            </button>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="md:hidden h-9 w-9 rounded-xl border border-white/10 bg-white/[0.04] flex items-center justify-center text-neutral-300 hover:text-white transition-colors"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="md:hidden mt-2 p-4 rounded-2xl bg-neutral-950/95 border border-white/15 backdrop-blur-2xl shadow-2xl space-y-4 font-mono text-xs uppercase tracking-wider"
            >
              <div className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      onClick={() => {
                        setActiveSection(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex items-center justify-between px-3.5 py-3 rounded-xl transition-colors ${
                        isActive
                          ? "bg-white/10 text-white font-bold"
                          : "text-neutral-300 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <span>{item.mobileLabel}</span>
                      {isActive && <span className={`w-1.5 h-1.5 rounded-full ${tokens.accentDot}`} />}
                    </a>
                  );
                })}
              </div>

              {/* Mobile Theme Swatches */}
              <div className="pt-3 border-t border-white/10 space-y-2">
                <div className="px-1 text-[10px] text-neutral-500">Theme Preset</div>
                <div className="grid grid-cols-2 gap-2">
                  {themeList.map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => onThemeChange(t.key)}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-[11px] transition-colors ${
                        activeTheme === t.key
                          ? "bg-white/10 border-white/25 text-white font-bold"
                          : "bg-white/[0.02] border-white/10 text-neutral-400"
                      }`}
                    >
                      <span className={`w-2.5 h-2.5 rounded-full ${t.swatchClass}`} />
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleResumeAction();
                }}
                className="w-full py-3.5 rounded-xl bg-white text-black font-bold flex items-center justify-center gap-2 btn-shimmer"
              >
                <Download className="w-4 h-4" />
                <span>{resumeUrl ? "Download PDF Resume" : "Download Resume (Print)"}</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
