export type PortfolioThemeKey = "obsidian" | "sapphire" | "emerald" | "cyber";

export interface PortfolioThemeTokens {
  key: PortfolioThemeKey;
  label: string;
  swatchClass: string;
  pageBg: string;
  accentText: string;
  accentTextSoft: string;
  accentTextHover: string;
  accentBg: string;
  accentBgSubtle: string;
  accentBorder: string;
  accentBorderHover: string;
  accentDot: string;
  glowRgba: string;
  glowSecondaryRgba: string;
  haloGradient: string;
  progressGradient: string;
  gridColor: string;
}

export const PORTFOLIO_THEMES: Record<PortfolioThemeKey, PortfolioThemeTokens> = {
  obsidian: {
    key: "obsidian",
    label: "Obsidian",
    swatchClass: "bg-neutral-400",
    pageBg: "bg-[#070709] text-neutral-100",
    accentText: "text-cyan-400",
    accentTextSoft: "text-cyan-300",
    accentTextHover: "hover:text-cyan-300",
    accentBg: "bg-cyan-500",
    accentBgSubtle: "bg-cyan-500/10",
    accentBorder: "border-cyan-500/30",
    accentBorderHover: "hover:border-cyan-400/50",
    accentDot: "bg-cyan-400",
    glowRgba: "rgba(56, 189, 248, 0.24)",
    glowSecondaryRgba: "rgba(168, 85, 247, 0.16)",
    haloGradient: "from-cyan-500/20 via-indigo-500/15 to-emerald-500/20",
    progressGradient: "from-cyan-400 via-sky-500 to-emerald-400",
    gridColor: "rgba(255, 255, 255, 0.035)",
  },
  sapphire: {
    key: "sapphire",
    label: "Sapphire",
    swatchClass: "bg-sky-500",
    pageBg: "bg-[#040914] text-sky-50",
    accentText: "text-sky-400",
    accentTextSoft: "text-sky-300",
    accentTextHover: "hover:text-sky-300",
    accentBg: "bg-sky-500",
    accentBgSubtle: "bg-sky-500/10",
    accentBorder: "border-sky-500/30",
    accentBorderHover: "hover:border-sky-400/50",
    accentDot: "bg-sky-400",
    glowRgba: "rgba(14, 165, 233, 0.28)",
    glowSecondaryRgba: "rgba(99, 102, 241, 0.2)",
    haloGradient: "from-sky-500/25 via-blue-500/15 to-cyan-400/20",
    progressGradient: "from-sky-400 via-blue-500 to-indigo-400",
    gridColor: "rgba(56, 189, 248, 0.045)",
  },
  emerald: {
    key: "emerald",
    label: "Emerald",
    swatchClass: "bg-emerald-500",
    pageBg: "bg-[#040d0a] text-emerald-50",
    accentText: "text-emerald-400",
    accentTextSoft: "text-emerald-300",
    accentTextHover: "hover:text-emerald-300",
    accentBg: "bg-emerald-500",
    accentBgSubtle: "bg-emerald-500/10",
    accentBorder: "border-emerald-500/30",
    accentBorderHover: "hover:border-emerald-400/50",
    accentDot: "bg-emerald-400",
    glowRgba: "rgba(52, 211, 153, 0.26)",
    glowSecondaryRgba: "rgba(6, 182, 212, 0.18)",
    haloGradient: "from-emerald-500/25 via-teal-500/15 to-cyan-400/20",
    progressGradient: "from-emerald-400 via-teal-400 to-cyan-400",
    gridColor: "rgba(52, 211, 153, 0.045)",
  },
  cyber: {
    key: "cyber",
    label: "Cyberpunk",
    swatchClass: "bg-purple-500",
    pageBg: "bg-[#0b0612] text-purple-50",
    accentText: "text-purple-400",
    accentTextSoft: "text-fuchsia-300",
    accentTextHover: "hover:text-fuchsia-300",
    accentBg: "bg-purple-500",
    accentBgSubtle: "bg-purple-500/10",
    accentBorder: "border-purple-500/30",
    accentBorderHover: "hover:border-fuchsia-400/50",
    accentDot: "bg-fuchsia-400",
    glowRgba: "rgba(192, 132, 252, 0.28)",
    glowSecondaryRgba: "rgba(236, 72, 153, 0.2)",
    haloGradient: "from-purple-500/25 via-fuchsia-500/15 to-cyan-400/20",
    progressGradient: "from-purple-400 via-fuchsia-500 to-pink-400",
    gridColor: "rgba(192, 132, 252, 0.045)",
  },
};

export function getPortfolioTheme(theme?: string): PortfolioThemeTokens {
  if (theme && theme in PORTFOLIO_THEMES) {
    return PORTFOLIO_THEMES[theme as PortfolioThemeKey];
  }
  return PORTFOLIO_THEMES.obsidian;
}
