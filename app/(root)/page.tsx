import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import {
  ArrowUpRight,
  Cpu,
  Server,
  Globe,
  Layers,
  Terminal,
  Code2,
  Workflow,
  ChevronRight,
  Lock,
  Smartphone,
  CheckCircle2,
  GraduationCap,
  Sparkles,
  ShieldCheck,
  Compass,
  Boxes,
} from "lucide-react";
import { HeroTerminalVisual } from "@/components/home/HeroTerminalVisual";
import { TiltCard } from "@/components/ui/TiltCard";
import { CyberGlowMesh } from "@/components/ui/CyberGlowMesh";
import { getServices } from "@/lib/actions/service.actions";
import {
  getPublishedProjects,
  getPublishedProjectsForTeamMember,
} from "@/lib/actions/project.actions";
import { getTestimonials } from "@/lib/actions/testimonial.actions";
import { getProducts } from "@/lib/actions/product.actions";
import { getTeamMemberBySlug } from "@/lib/actions/team.actions";
import { TestimonialsMarquee } from "@/components/home/TestimonialsMarquee";
import { FounderDeliverySection } from "@/components/home/FounderDeliverySection";
import {
  FOUNDER_INFO,
  ENGINEERING_APPROACH,
} from "@/constants/verifiedData";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "RIZMEC — Business Software, ERP & Workflow Automation",
  description:
    "Founder-led software engineering from Dhaka, Bangladesh. RIZMEC builds custom web applications, ERP, LMS and CMS platforms, REST APIs, and workflow automation.",
  keywords: [
    "RIZMEC",
    "rizmec",
    "rizmec.com",
    "founder-led software engineering",
    "custom web applications",
    "ERP LMS CMS platforms",
    "REST API development",
    "RAG workflow automation",
    "Next.js React TypeScript",
    "Linux VPS Docker Coolify",
    "Bangladesh software engineering",
  ],
  alternates: {
    canonical: "https://rizmec.com",
  },
};

const iconMap: Record<string, React.ReactNode> = {
  Cpu: <Cpu className="w-5 h-5 text-white" />,
  Server: <Server className="w-5 h-5 text-white" />,
  Globe: <Globe className="w-5 h-5 text-white" />,
  Layers: <Layers className="w-5 h-5 text-white" />,
  Smartphone: <Smartphone className="w-5 h-5 text-white" />,
  Workflow: <Workflow className="w-5 h-5 text-white" />,
  Terminal: <Terminal className="w-5 h-5 text-white" />,
  Code2: <Code2 className="w-5 h-5 text-white" />,
};

export default async function HomePage() {
  const [servicesRes, projectsRes, testimonialsRes, productsRes, founderRes] =
    await Promise.all([
      getServices({ published: true, limit: 6 }),
      getPublishedProjects({ featured: true, limit: 3 }),
      getTestimonials({ published: true, featured: true, limit: 12 }),
      getProducts({ published: true, limit: 6 }),
      getTeamMemberBySlug(FOUNDER_INFO.slug),
    ]);

  const services = servicesRes.success ? servicesRes.data : [];
  const projects = projectsRes.success ? projectsRes.data : [];
  const testimonials = testimonialsRes.success ? testimonialsRes.data : [];
  const products = productsRes.success ? productsRes.data : [];
  const founder = founderRes.success
    ? founderRes.data?.published === false
      ? null
      : founderRes.data || FOUNDER_INFO
    : FOUNDER_INFO;
  const founderProjectsRes = founder?._id
    ? await getPublishedProjectsForTeamMember(String(founder._id))
    : { success: true, data: [] as any[] };
  const founderProjects = [
    ...(founder?.customProjects || []),
    ...(founderProjectsRes.success ? founderProjectsRes.data : []).map((project: any) => ({
      title: project.title,
      description: project.summary || project.description,
      role: project.role,
      technologies: project.technologies || [],
      liveUrl: project.liveUrl || "",
      metrics: project.metrics || [],
    })),
  ];
  const uniqueFounderProjects = Array.from(
    new Map(founderProjects.map((project: any) => [project.title, project])).values(),
  );

  return (
    <div className="relative overflow-hidden bg-[#09090b]">
      {/* Cinematic Ambient Mesh & Grid Background */}
      <CyberGlowMesh intensity="medium" />
      <div className="absolute inset-0 tech-grid opacity-30 pointer-events-none" />

      {/* ========================================================
          1. HERO SECTION: Editorial Authority & Visual Preview
      ======================================================== */}
      <section className="relative pt-36 pb-20 md:pt-44 md:pb-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Headline, Copy & CTAs */}
          <div className="lg:col-span-7 space-y-8">
            {/* System Telemetry Badge */}
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-white/15 bg-white/[0.03] backdrop-blur-xl shadow-lg border-glow">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400/50" />
              <span className="font-mono text-xs tracking-widest text-neutral-300 uppercase">
                FOUNDER-LED SOFTWARE ENGINEERING
              </span>
            </div>

            {/* Editorial Headline */}
            <h1 className="text-4xl sm:text-6xl xl:text-7xl font-black tracking-tight leading-[1.08] text-chrome">
              Software built <br />
              <span className="text-neutral-400">around your business workflows.</span>
            </h1>

            {/* Subtext */}
            <p className="text-lg sm:text-xl text-neutral-400 font-light max-w-2xl leading-relaxed font-sans">
              We build custom web applications, ERP, LMS and CMS platforms, APIs, and workflow automation. Work is led from discovery through deployment by our founder in Dhaka, Bangladesh.
            </p>

            {/* Hero CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white text-black font-semibold text-xs tracking-widest uppercase btn-shimmer btn-glow group"
              >
                <span>Discuss Your Project</span>
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>

              <Link
                href="/work"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full border border-white/20 text-white font-mono text-xs tracking-wider uppercase btn-glow-outline backdrop-blur-sm"
              >
                <span>Explore Our Work</span>
                <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
              </Link>
            </div>
          </div>

          {/* Right Column: Interactive Terminal Preview */}
          <HeroTerminalVisual />
        </div>

        {/* Hero Architectural Credibility Strip */}
        <div
          data-reveal
          className="mt-20 pt-8 border-t border-white/10 grid grid-cols-2 md:grid-cols-4 gap-6 font-mono text-xs"
        >
          <div className="p-4 rounded-xl border border-white/5 bg-white/[0.01] backdrop-blur-sm">
            <div className="text-neutral-400 uppercase tracking-wider mb-1">
              Shipped Applications
            </div>
            <div className="text-base sm:text-lg font-bold text-white tracking-tight">
              30+
            </div>
            <div className="text-[11px] text-neutral-500 mt-1">
              Across ERP, LMS, CMS, CRM &amp; e-commerce
            </div>
          </div>

          <div className="p-4 rounded-xl border border-white/5 bg-white/[0.01] backdrop-blur-sm">
            <div className="text-neutral-400 uppercase tracking-wider mb-1">
              REST API Speed
            </div>
            <div className="text-base sm:text-lg font-bold text-white tracking-tight">
              30% Faster
            </div>
            <div className="text-child text-[11px] text-neutral-500 mt-1">
              Measured improvement on a production project
            </div>
          </div>

          <div className="p-4 rounded-xl border border-white/5 bg-white/[0.01] backdrop-blur-sm">
            <div className="text-neutral-400 uppercase tracking-wider mb-1">
              Database Queries
            </div>
            <div className="text-base sm:text-lg font-bold text-white tracking-tight">
              40% Faster
            </div>
            <div className="text-[11px] text-neutral-500 mt-1">
              Measured improvement on a production project
            </div>
          </div>

          <div className="p-4 rounded-xl border border-white/5 bg-white/[0.01] backdrop-blur-sm">
            <div className="text-neutral-400 uppercase tracking-wider mb-1">
              Manual Processing
            </div>
            <div className="text-base sm:text-lg font-bold text-white tracking-tight">
              25% Less
            </div>
            <div className="text-[11px] text-neutral-500 mt-1">
              Measured reduction in a production workflow
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          2. POSITIONING & PHILOSOPHY: Software for the work behind your business
      ======================================================== */}
      <section className="py-24 border-t border-white/10 bg-neutral-950/60 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div data-reveal className="max-w-3xl mb-16 space-y-3">
            <span className="text-xs font-mono tracking-widest text-emerald-400 uppercase font-semibold flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              // How We Work
            </span>
            <h2 className="text-3xl sm:text-5xl font-bold text-white tracking-tight text-chrome">
              Start with the work. Build the right system.
            </h2>
            <p className="text-neutral-400 text-base sm:text-lg leading-relaxed font-sans">
              We learn how your team works, then shape the software around its users,
              data, permissions, and integrations. The goal is a useful system your
              team can understand and use in its day-to-day work.
            </p>
          </div>

          <div data-reveal-stagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <TiltCard data-reveal maxTilt={10} glareOpacity={0.18}>
              <div className="p-8 rounded-2xl border border-white/10 bg-neutral-900/50 backdrop-blur-xl hover:border-white/30 transition-all space-y-4 h-full flex flex-col justify-between group">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl border border-white/15 flex items-center justify-center bg-white/5 group-hover:bg-white/10 group-hover:scale-105 transition-all shadow-inner">
                    <Code2 className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-white tracking-tight">
                    Custom Engineering
                  </h3>
                  <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                    Full-stack web applications built with Next.js, React, TypeScript, and Node.js around your team’s tasks and roles.
                  </p>
                </div>
                <div className="pt-4 border-t border-white/5 flex items-center gap-2 text-[10px] font-mono text-neutral-500 uppercase tracking-widest">
                  <span>01</span>
                  <span>/</span>
                  <span>WEB_APPLICATIONS</span>
                </div>
              </div>
            </TiltCard>

            <TiltCard data-reveal maxTilt={10} glareOpacity={0.18}>
              <div className="p-8 rounded-2xl border border-white/10 bg-neutral-900/50 backdrop-blur-xl hover:border-white/30 transition-all space-y-4 h-full flex flex-col justify-between group">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl border border-white/15 flex items-center justify-center bg-white/5 group-hover:bg-white/10 group-hover:scale-105 transition-all shadow-inner">
                    <Cpu className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-white tracking-tight">
                    Practical AI &amp; Automation
                  </h3>
                  <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                    RAG knowledge retrieval and n8n or Make workflows for specific, repeatable business tasks.
                  </p>
                </div>
                <div className="pt-4 border-t border-white/5 flex items-center gap-2 text-[10px] font-mono text-neutral-500 uppercase tracking-widest">
                  <span>02</span>
                  <span>/</span>
                  <span>RAG_AND_AUTOMATION</span>
                </div>
              </div>
            </TiltCard>

            <TiltCard data-reveal maxTilt={10} glareOpacity={0.18}>
              <div className="p-8 rounded-2xl border border-white/10 bg-neutral-900/50 backdrop-blur-xl hover:border-white/30 transition-all space-y-4 h-full flex flex-col justify-between group">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl border border-white/15 flex items-center justify-center bg-white/5 group-hover:bg-white/10 group-hover:scale-105 transition-all shadow-inner">
                    <Server className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-white tracking-tight">
                    Reliable Architecture
                  </h3>
                  <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                    Linux VPS deployments using Docker and Coolify, with setup and handover suited to each project.
                  </p>
                </div>
                <div className="pt-4 border-t border-white/5 flex items-center gap-2 text-[10px] font-mono text-neutral-500 uppercase tracking-widest">
                  <span>03</span>
                  <span>/</span>
                  <span>LINUX_VPS_DEPLOYMENT</span>
                </div>
              </div>
            </TiltCard>

            <TiltCard data-reveal maxTilt={10} glareOpacity={0.18}>
              <div className="p-8 rounded-2xl border border-white/10 bg-neutral-900/50 backdrop-blur-xl hover:border-white/30 transition-all space-y-4 h-full flex flex-col justify-between group">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl border border-white/15 flex items-center justify-center bg-white/5 group-hover:bg-white/10 group-hover:scale-105 transition-all shadow-inner">
                    <Lock className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-white tracking-tight">
                    Data Protection &amp; Security
                  </h3>
                  <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                    Role-based access control and API validation, with clear permissions for staff and administrators.
                  </p>
                </div>
                <div className="pt-4 border-t border-white/5 flex items-center gap-2 text-[10px] font-mono text-neutral-500 uppercase tracking-widest">
                  <span>04</span>
                  <span>/</span>
                  <span>ROLE_BASED_ACCESS</span>
                </div>
              </div>
            </TiltCard>
          </div>
        </div>
      </section>

      {/* ========================================================
          3. CORE SERVICES (Custom Software, Platforms, AI Automation)
      ======================================================== */}
      <section className="py-24 border-t border-white/10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div data-reveal className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <span className="text-xs font-mono tracking-widest text-cyan-400 uppercase font-semibold flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              // Core Capabilities
            </span>
            <h2 className="text-3xl sm:text-5xl font-bold text-white tracking-tight mt-2 text-chrome">
              Engineering Disciplines
            </h2>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/15 bg-white/[0.02] text-xs font-mono text-neutral-300 uppercase tracking-wider btn-glow-outline"
          >
            <span>View All Capabilities</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div data-reveal-stagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.slice(0, 6).map((service: any) => {
            const icon = iconMap[service.iconName] || (
              <Terminal className="w-5 h-5 text-white" />
            );
            return (
              <TiltCard data-reveal key={service.slug} maxTilt={8} glareOpacity={0.14}>
                <Link
                  href={`/services/${service.slug}`}
                  className="p-8 rounded-2xl border border-white/10 bg-neutral-900/40 backdrop-blur-xl hover:border-white/30 transition-all flex flex-col justify-between space-y-6 h-full group"
                >
                  <div className="space-y-4">
                    <div className="w-10 h-10 rounded-xl border border-white/15 bg-white/5 flex items-center justify-center group-hover:scale-105 transition-transform">
                      {icon}
                    </div>

                    <div>
                      <h3 className="text-xl font-bold text-white group-hover:text-cyan-200 transition-colors">
                        {service.title}
                      </h3>
                      <p className="text-xs font-mono text-neutral-400 mt-1">
                        {service.tagline}
                      </p>
                    </div>

                    <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                      {service.shortDescription}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs font-mono text-neutral-400 group-hover:text-white transition-colors">
                    <span>Inspect Capability</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </div>
                </Link>
              </TiltCard>
            );
          })}
        </div>
      </section>

      {/* ========================================================
          4. OUR PRODUCTS & ENGINEERED PLATFORMS
      ======================================================== */}
      <section className="py-24 border-t border-white/10 bg-neutral-950/80 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 relative">
          <div data-reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-4 max-w-3xl">
              <span className="text-xs font-mono tracking-widest text-indigo-400 uppercase font-semibold flex items-center gap-2">
                <Boxes className="w-4 h-4 text-indigo-400" />
                // Products &amp; Tools
              </span>
              <h2 className="text-3xl sm:text-5xl font-bold text-white tracking-tight text-chrome">
                Products we build and use
              </h2>
              <p className="text-neutral-400 text-base sm:text-lg leading-relaxed font-sans">
                Explore RIZMEC products, internal tools, and prototypes. Each page explains what the product does and its current status.
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/15 bg-white/[0.02] text-xs font-mono text-neutral-300 uppercase tracking-wider hover:bg-white/5 transition-colors self-start md:self-auto"
            >
              <span>Explore All Products</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div data-reveal-stagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product: any) => {
              const statusLabel =
                product.status === "internal"
                  ? "INTERNAL"
                  : product.status === "prototype"
                  ? "PROTOTYPE"
                  : product.status === "concept"
                  ? "CONCEPT"
                  : "SEE DETAILS";

              return (
                <TiltCard data-reveal key={product.slug} maxTilt={6} glareOpacity={0.15}>
                  <div className="p-6 sm:p-8 rounded-2xl border border-white/10 bg-neutral-900/50 backdrop-blur-xl hover:border-white/30 transition-all flex flex-col justify-between space-y-6 h-full group">
                    <div className="space-y-5">
                      {/* Product Image preview */}
                      {product.image ? (
                        <div className="w-full h-44 rounded-xl overflow-hidden border border-white/10 bg-neutral-950 relative">
                          <img
                            src={product.image}
                            alt={product.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                      ) : (
                        <div className="w-full h-32 rounded-xl border border-white/5 bg-gradient-to-br from-white/[0.03] to-white/[0.01] flex flex-col items-center justify-center font-mono text-xs text-neutral-500 p-4 text-center">
                          <Boxes className="w-8 h-8 text-neutral-600 mb-2" />
                          <span className="text-[11px] text-neutral-500">Engineered Platform</span>
                        </div>
                      )}

                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-wider uppercase border border-white/15 bg-white/5 text-neutral-300">
                          {product.category}
                        </span>
                        <div className="flex items-center gap-1.5 font-mono text-[11px] text-emerald-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          <span>{statusLabel}</span>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-xl font-bold text-white tracking-tight group-hover:text-cyan-300 transition-colors">
                          {product.title}
                        </h3>
                        {product.tagline && (
                          <p className="text-xs font-mono text-neutral-400 mt-1 line-clamp-1">
                            {product.tagline}
                          </p>
                        )}
                      </div>

                      <p className="text-xs text-neutral-400 leading-relaxed line-clamp-3">
                        {product.summary}
                      </p>

                      {product.features && product.features.length > 0 && (
                        <div className="space-y-1.5 pt-3 border-t border-white/5">
                          {product.features.slice(0, 3).map((feat: string) => (
                            <div key={feat} className="flex items-start gap-2 text-xs text-neutral-300">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                              <span className="line-clamp-1">{feat}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-5 border-t border-white/10 flex items-center justify-between gap-3">
                      {product.url ? (
                        <a
                          href={product.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-mono text-cyan-400 hover:text-cyan-300"
                        >
                          <Globe className="w-3.5 h-3.5" />
                          <span>Live Site</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-[11px] font-mono text-neutral-500">
                          Project Details
                        </span>
                      )}

                      <Link
                        href={`/products/${product.slug}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-black font-mono text-xs font-semibold uppercase tracking-wider hover:bg-neutral-200 transition-all"
                      >
                        <span>Details</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                </TiltCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================================
          5. FEATURED CASE STUDIES / WORK (Genuine Engineering Work)
      ======================================================== */}
      <section className="py-24 border-t border-white/10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div data-reveal className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <span className="text-xs font-mono tracking-widest text-amber-400 uppercase font-semibold flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              // Engineering Case Studies
            </span>
            <h2 className="text-3xl sm:text-5xl font-bold text-white tracking-tight mt-2 text-chrome">
              Selected Projects &amp; Platforms
            </h2>
          </div>
          <Link
            href="/work"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/15 bg-white/[0.02] text-xs font-mono text-neutral-300 uppercase tracking-wider btn-glow-outline"
          >
            <span>All Case Studies</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="space-y-12">
          {projects.map((project: any) => (
            <TiltCard data-reveal key={project.slug} maxTilt={4} glareOpacity={0.12}>
              <div className="p-8 sm:p-12 rounded-3xl border border-white/10 bg-neutral-900/40 backdrop-blur-2xl hover:border-white/30 transition-all grid grid-cols-1 lg:grid-cols-12 gap-8 items-center group">
                <div className="lg:col-span-7 space-y-5">
                  <div className="flex items-center gap-3 text-xs font-mono text-neutral-400">
                    <span className="text-white uppercase font-bold px-2.5 py-1 rounded bg-white/5 border border-white/10">
                      {project.clientName}
                    </span>
                    <span>//</span>
                    <span className="text-cyan-300">{project.industry}</span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight group-hover:text-neutral-100">
                    {project.title}
                  </h3>

                  <p className="text-sm text-neutral-400 leading-relaxed font-sans">
                    {project.summary}
                  </p>

                  {/* Metrics */}
                  <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10">
                    {(project.metrics || []).map((m: any) => (
                      <div
                        key={m.label}
                        className="p-3 rounded-xl bg-white/[0.02] border border-white/5"
                      >
                        <div className="text-lg sm:text-xl font-bold text-white font-mono">
                          {m.value}
                        </div>
                        <div className="text-[11px] text-neutral-400 font-mono uppercase mt-0.5">
                          {m.label}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4">
                    <Link
                      href={`/work/${project.slug}`}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-black font-mono text-xs font-semibold tracking-widest uppercase btn-shimmer btn-glow group/btn"
                    >
                      <span>Read Architectural Breakdown</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-5 relative aspect-video rounded-2xl overflow-hidden border border-white/15 shadow-2xl bg-neutral-950">
                  <img
                    src={project.thumbnail}
                    alt={project.title}
                    className="w-full h-full object-cover grayscale contrast-125 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                </div>
              </div>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* ========================================================
          6. ENGINEERING APPROACH (6-Step Methodology)
      ======================================================== */}
      <section className="py-24 border-t border-white/10 bg-neutral-950/60 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div data-reveal className="max-w-3xl mb-16 space-y-3">
            <span className="text-xs font-mono tracking-widest text-cyan-400 uppercase font-semibold flex items-center gap-2">
              <Compass className="w-4 h-4 text-cyan-400" />
              // Delivery Methodology
            </span>
            <h2 className="text-3xl sm:text-5xl font-bold text-white tracking-tight text-chrome">
              How We Engineer Software
            </h2>
            <p className="text-neutral-400 text-base sm:text-lg leading-relaxed font-sans">
              A clear sequence helps us agree on scope, share progress, and prepare a useful handover. The exact steps depend on the project.
            </p>
          </div>

          <div data-reveal-stagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ENGINEERING_APPROACH.map((step) => (
              <div
                data-reveal
                key={step.step}
                className="p-8 rounded-2xl border border-white/10 bg-neutral-900/40 backdrop-blur-xl space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="font-mono text-2xl font-black text-white text-chrome">
                    {step.step}
                  </div>
                  <h3 className="text-lg font-bold text-white">
                    {step.title}
                  </h3>
                  <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FounderDeliverySection founder={founder} projects={uniqueFounderProjects} />

      {/* ========================================================
          8. TESTIMONIALS (Marquee - rendered only if genuine verified reviews exist)
      ======================================================== */}
      {testimonials.length > 0 && (
        <TestimonialsMarquee testimonials={testimonials} />
      )}

      {/* ========================================================
          9. HOSTINGER OFFICIAL PARTNER — COMPACT CTA
      ======================================================== */}
      <section className="py-16 border-t border-white/10 bg-neutral-950 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            data-reveal
            className="animate-gradient-pan relative overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-r from-[#673DE6]/15 via-[#09090b] to-[#673DE6]/10 p-6 sm:p-8 shadow-xl"
          >
            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-[#673DE6]/10 blur-[120px] rounded-full pointer-events-none" />
            <div className="relative flex flex-col lg:flex-row items-center justify-between gap-6">
              <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
                <a
                  href="https://www.hostinger.com?REFERRALCODE=RIZMEC"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Hostinger Official Partner"
                  className="shrink-0 animate-float-soft"
                >
                  <img
                    src="/assets/hostinger/Badge_brand_dark_320×120.png"
                    alt="Hostinger Official Partner"
                    width="140"
                    height="52"
                    className="w-32 sm:w-36 h-auto hover:opacity-90 transition-opacity"
                  />
                </a>
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 text-xs font-mono text-[#9D80F4] font-semibold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>RECOMMENDED CLOUD &amp; VPS HOSTING</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                    Reliable Cloud Hosting Partnered with Rizmec
                  </h3>
                  <p className="text-xs sm:text-sm text-neutral-400 font-sans max-w-xl">
                    Deploy your custom applications on optimized cloud and VPS hosting. Use coupon code <span className="text-white font-mono font-bold">RIZMEC</span> for exclusive partner discounts.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full sm:w-auto">
                <a
                  href="https://www.hostinger.com?REFERRALCODE=RIZMEC"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#673DE6] text-white font-semibold text-xs tracking-widest uppercase btn-shimmer btn-glow-purple group whitespace-nowrap w-full sm:w-auto"
                >
                  <span>Explore Hosting</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          10. VIDEO ADS & MEDIA SHOWCASE
      ======================================================== */}
      <section className="py-24 border-t border-white/10 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-red-500/[0.06] blur-[180px] rounded-full pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left: Content */}
            <div data-reveal="left" className="space-y-6">
              <span className="text-xs font-mono tracking-widest text-red-400 uppercase font-semibold flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                // Video Content
              </span>
              <h2 className="text-3xl sm:text-5xl font-bold text-white tracking-tight text-chrome">
                Our Video Ads &amp; Media
              </h2>
              <p className="text-neutral-400 text-base sm:text-lg leading-relaxed max-w-lg font-sans">
                Explore our curated collection of short-form reels and
                video content — engineered to present, demonstrate,
                and showcase digital products and software platforms.
              </p>
              <div className="pt-2">
                <Link
                  href="/ads"
                  className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white text-black font-semibold text-xs tracking-widest uppercase btn-shimmer btn-glow group"
                >
                  <span>Explore Video Gallery</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </div>

            {/* Right: Video Preview Cards */}
            <div data-reveal="right" className="grid grid-cols-3 gap-3">
              {/* Reel Preview */}
              <div className="rounded-2xl border border-white/10 bg-neutral-900/50 backdrop-blur-xl overflow-hidden aspect-[9/16] relative group hover:border-red-500/30 transition-all">
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10" />
                <div className="absolute inset-0 flex items-center justify-center z-20">
                  <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center group-hover:bg-red-500/80 group-hover:border-red-400/50 transition-all">
                    <svg className="w-4 h-4 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                </div>
                <div className="absolute bottom-3 left-3 right-3 z-20">
                  <span className="text-[10px] font-mono text-red-400 uppercase tracking-widest">
                    Reel
                  </span>
                </div>
                <div className="w-full h-full bg-gradient-to-br from-neutral-800 to-neutral-950" />
              </div>

              {/* Full Video Preview */}
              <div className="col-span-2 rounded-2xl border border-white/10 bg-neutral-900/50 backdrop-blur-xl overflow-hidden aspect-video relative group hover:border-red-500/30 transition-all self-center">
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10" />
                <div className="absolute inset-0 flex items-center justify-center z-20">
                  <div className="w-14 h-14 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center group-hover:bg-red-500/80 group-hover:border-red-400/50 transition-all">
                    <svg className="w-6 h-6 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                </div>
                <div className="absolute bottom-3 left-3 right-3 z-20">
                  <span className="text-[10px] font-mono text-red-400 uppercase tracking-widest">
                    Video Showcase
                  </span>
                </div>
                <div className="w-full h-full bg-gradient-to-br from-neutral-800 to-neutral-950" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          11. FINAL COMMERCIAL CTA: Discuss Your Project
      ======================================================== */}
      <section className="py-28 border-t border-white/10 bg-black text-center relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-white/[0.03] rounded-full blur-[160px] pointer-events-none" />
        <div data-reveal className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 relative">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/15 bg-white/[0.03] text-xs font-mono text-neutral-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="tracking-widest uppercase">START WITH YOUR WORKFLOW</span>
          </div>
          <h2 className="text-4xl sm:text-6xl font-black text-white tracking-tight text-chrome">
            What would you like your software to make easier?
          </h2>
          <p className="text-neutral-400 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed font-sans">
            Tell us what takes too long, what your team needs to manage, or which systems need to work together. We&apos;ll help you scope a practical next step.
          </p>
          <div className="pt-4 flex flex-wrap justify-center gap-4">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-9 py-4 rounded-full bg-white text-black font-semibold text-xs tracking-widest uppercase btn-shimmer btn-glow group"
            >
              <span>Start a Conversation</span>
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 px-9 py-4 rounded-full border border-white/20 text-white font-mono text-xs tracking-wider uppercase btn-glow-outline backdrop-blur-sm"
            >
              <span>Explore Capabilities</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
