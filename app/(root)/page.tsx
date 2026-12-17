import Link from "next/link";
import { Metadata } from "next";
import { ArrowRight, ArrowUpRight, Check, ChevronRight, Layers3 } from "lucide-react";
import { getServices } from "@/lib/actions/service.actions";
import { getPublishedProjects } from "@/lib/actions/project.actions";
import { getTestimonials } from "@/lib/actions/testimonial.actions";
import { getProducts } from "@/lib/actions/product.actions";
import { getTeamMemberBySlug } from "@/lib/actions/team.actions";
import { FOUNDER_INFO, ENGINEERING_APPROACH } from "@/constants/verifiedData";
import FounderDeliverySection from "@/components/home/FounderDeliverySection";
import HeroSystemScene from "@/components/home/HeroSystemScene";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "RIZMEC — Business software built around how you work",
  description: "RIZMEC designs and builds business platforms, ERPs and automation for schools, service businesses and growing teams.",
  alternates: { canonical: "https://rizmec.com" },
  openGraph: {
    title: "RIZMEC — Business software built around how you work",
    description: "Business platforms, ERPs and workflow automation for schools, service businesses and growing teams.",
    url: "https://rizmec.com",
    siteName: "RIZMEC",
    type: "website",
    images: [{ url: "/assets/images/rizmec-social.png", width: 1200, height: 630, alt: "RIZMEC — business software built around how you work" }],
  },
};

const serviceGroups = [
  { title: "Business platforms and ERP", terms: /business platform|erp|crm|education/i },
  { title: "Web and e-commerce", terms: /web|e-commerce|commerce|custom software|application/i },
  { title: "AI and workflow automation", terms: /\bai\b|automation|workflow/i },
  { title: "Cloud, deployment and support", terms: /cloud|deployment|maintenance|support|infrastructure/i },
];

const genericClientNames = new Set(["international education consultancy", "business services enterprise"]);

function projectHrefForTestimonial(testimonial: any, projects: any[]) {
  const project = projects.find((item) => String(item._id) === String(testimonial.projectId));
  return project ? `/work/${project.slug}` : null;
}

export default async function HomePage() {
  const [servicesRes, projectsRes, testimonialsRes, productsRes, founderRes] = await Promise.all([
    getServices({ published: true, limit: 30 }),
    getPublishedProjects({ featured: true, limit: 4 }),
    getTestimonials({ published: true, featured: true, limit: 3 }),
    getProducts({ published: true, limit: 12 }),
    getTeamMemberBySlug(FOUNDER_INFO.slug),
  ]);
  const services = servicesRes.success ? servicesRes.data : [];
  const projects = projectsRes.success ? projectsRes.data : [];
  const testimonials = testimonialsRes.success ? testimonialsRes.data.slice(0, 3) : [];
  const products = productsRes.success ? productsRes.data : [];
  const founder = founderRes.success
    ? founderRes.data?.published === false ? null : founderRes.data || FOUNDER_INFO
    : FOUNDER_INFO;

  const realClients: string[] = [...new Set<string>(projects.map((project: any) => String(project.clientName || "").trim()).filter((name: string) => name && !genericClientNames.has(name.toLowerCase())))].slice(0, 5);
  const labProducts = products.filter((product: any) => /satire|game|lab/i.test(`${product.title} ${product.category} ${product.slug}`));
  const featuredProducts = products.filter((product: any) => !labProducts.includes(product)).slice(0, 2);

  return <div className="overflow-x-clip">
    <section className="site-container grid min-h-[690px] items-center gap-10 pb-20 pt-32 sm:pt-36 lg:min-h-[760px] lg:grid-cols-12 lg:gap-6 lg:pb-24">
      <div className="relative z-10 space-y-7 lg:col-span-6">
        <p className="eyebrow">Software for the work behind your business</p>
        <h1 className="max-w-[760px] text-[clamp(2.7rem,4.8vw,4.75rem)] font-semibold leading-[1.01] tracking-[-.055em] text-[#F4F2EE]">Your operations, built into software that works.</h1>
        <p className="max-w-[570px] text-base leading-7 text-[#A6A6B0] sm:text-lg">RIZMEC designs and builds business platforms, ERPs and automation for schools, service businesses and growing teams.</p>
        <div className="flex flex-col gap-3 pt-1 sm:flex-row">
          <Link href="/contact" className="btn-primary inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold">Start a project <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></Link>
          <Link href="/work" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/20 px-6 text-sm font-medium text-[#F4F2EE] transition-colors hover:border-white/40 hover:bg-white/[.04]">See our work <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 text-xs text-[#A6A6B0]"><span className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#D9B978]" /> Founder-led delivery</span><span>Dhaka, Bangladesh</span><span>Working globally</span></div>
      </div>
      <div className="relative lg:col-span-6 lg:col-start-7"><HeroSystemScene /></div>
    </section>

    {realClients.length > 0 && <section aria-label="Selected clients" className="border-y border-white/10 bg-[#111115]/70">
      <div className="site-container flex flex-col gap-5 py-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[#A6A6B0]">Selected teams and organizations</p>
        <ul className="flex flex-wrap items-center gap-x-8 gap-y-3">{realClients.map((name) => <li key={name} className="text-sm font-medium text-[#D9D8D4]">{name}</li>)}</ul>
      </div>
    </section>}

    <section className="site-container site-section">
      <div className="mb-10 grid gap-5 md:grid-cols-12 md:items-end"><div className="md:col-span-7"><p className="eyebrow">How we help</p><h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-[#F4F2EE] sm:text-4xl">From scattered records to a system your team can rely on.</h2></div><p className="max-w-md text-sm leading-6 text-[#A6A6B0] md:col-span-4 md:col-start-9">We start with the work your team already does, then shape the software around its real processes and needs.</p></div>
      <div className="grid gap-4 md:grid-cols-2">
        {serviceGroups.map((group, index) => {
          const service = services.find((item: any) => group.terms.test(item.title));
          if (!service) return null;
          const matchingProject = projects.find((project: any) => (project.services || []).some((name: string) => name.toLowerCase() === service.title.toLowerCase()));
          const delivery = service.deliverables?.[0] || service.features?.[0]?.title;
          return <article key={group.title} className="surface-card group p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4"><div><p className="font-mono text-xs text-[#777780]">0{index + 1}</p><h3 className="mt-3 text-xl font-semibold text-[#F4F2EE]">{group.title}</h3></div><Layers3 aria-hidden="true" className="h-5 w-5 text-[#D9B978]" /></div>
            <p className="mt-4 max-w-xl text-sm leading-6 text-[#A6A6B0]">{service.shortDescription}</p>
            {delivery && <p className="mt-5 border-t border-white/10 pt-4 text-sm text-[#D8D7D2]"><span className="text-[#777780]">Typical delivery · </span>{delivery}</p>}
            {matchingProject && <Link href={`/work/${matchingProject.slug}`} className="mt-4 inline-flex items-center gap-1.5 text-sm text-[#D9B978] hover:text-[#F4F2EE]">Related work: {matchingProject.title}<ChevronRight aria-hidden="true" className="h-4 w-4" /></Link>}
            <Link href={`/services/${service.slug}`} className="mt-6 inline-flex min-h-10 items-center gap-2 border-t border-white/10 pt-4 text-sm text-[#F4F2EE] transition-colors hover:text-[#D9B978]">Explore {service.title}<ArrowUpRight aria-hidden="true" className="h-4 w-4" /></Link>
          </article>;
        })}
      </div>
    </section>

    {projects.length > 0 && <section className="site-section bg-[#111115]/60">
      <div className="site-container">
        <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow">Selected work</p><h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#F4F2EE] sm:text-4xl">Built to solve real operating problems.</h2></div><Link href="/work" className="inline-flex min-h-11 items-center gap-2 text-sm text-[#D9B978] hover:text-[#F4F2EE]">View all work <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></div>
        <div className="grid gap-5 md:grid-cols-2">{projects.map((project: any, index: number) => <article key={project.slug} className="surface-card group overflow-hidden transition-transform duration-300 hover:-translate-y-1">
          <Link href={`/work/${project.slug}`} className="relative block aspect-[16/9] overflow-hidden border-b border-white/10 bg-[#0b0d11] focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#D9B978]" aria-label={`Open ${project.title} case study`}>
            <img src={project.thumbnail} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-2xl" loading="lazy" />
            <img src={project.thumbnail} alt="" className="absolute inset-0 h-full w-full object-contain p-2 transition-transform duration-700 group-hover:scale-[1.025] sm:p-3" loading={index === 0 ? "eager" : "lazy"} />
            <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/65 via-transparent to-transparent" />
            <span className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4"><span className="line-clamp-1 text-xs text-white/70">{project.industry}</span><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-black/35 text-white transition-colors group-hover:bg-[#D9B978] group-hover:text-black"><ArrowUpRight aria-hidden="true" className="h-4 w-4" /></span></span>
          </Link>
          <div className="flex h-full flex-col p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] uppercase tracking-[.12em] text-[#85858e]"><span className="text-[#D9B978]">Featured</span>{project.clientName && !genericClientNames.has(String(project.clientName).toLowerCase()) && <span>{project.clientName}</span>}<span>{String(project.technologies?.length || 0).padStart(2, "0")} technologies</span></div>
            <h3 className="mt-2.5 text-xl font-semibold leading-snug tracking-[-.02em] text-[#F4F2EE]">{project.title}</h3>
            <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#A6A6B0]">{project.summary || project.challenge}</p>
            {project.results && !project.metrics?.length && <p className="mt-3 flex items-start gap-2 rounded-xl border border-[#D9B978]/15 bg-[#D9B978]/[.045] px-3 py-2 text-xs leading-5 text-[#E5D3AB]"><Check aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" /><span className="line-clamp-2">{project.results}</span></p>}
            {!!project.metrics?.length && <ul className="mt-4 flex flex-wrap gap-1.5">{project.metrics.slice(0, 2).map((metric: any) => <li key={metric.label} className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] text-[#D8D7D2]"><strong className="text-[#F4F2EE]">{metric.value}</strong> {metric.label}</li>)}</ul>}
            {!!project.technologies?.length && <div className="mt-4 flex flex-wrap gap-1.5">{project.technologies.slice(0, 4).map((technology: string) => <span key={technology} className="rounded-md bg-white/[.045] px-2 py-1 font-mono text-[10px] text-[#92939b]">{technology}</span>)}</div>}
            <Link href={`/work/${project.slug}`} className="mt-5 inline-flex min-h-10 w-fit items-center gap-2 text-sm font-medium text-[#F4F2EE] transition-colors hover:text-[#D9B978]">Read case study <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
          </div>
        </article>)}</div>
      </div>
    </section>}

    <section className="site-section border-y border-white/[.06] bg-[#111216]/55">
      <div className="site-container">
        <div className="mb-9 flex flex-col gap-5 md:flex-row md:items-end md:justify-between"><div><p className="eyebrow">A clear path from idea to launch</p><h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-[#F4F2EE] sm:text-4xl">A delivery process you can follow.</h2></div><p className="max-w-md text-sm leading-6 text-[#A6A6B0]">Six clear stages keep the work visible, decisions grounded, and progress easy to follow.</p></div>
        <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{ENGINEERING_APPROACH.map((step: any) => <li key={step.step} className="group relative overflow-hidden rounded-2xl border border-white/[.09] bg-[#14151a]/85 p-5 transition-colors duration-300 hover:border-[#D9B978]/30 sm:p-6">
          <div className="mb-5 flex items-center justify-between"><span className="font-mono text-xs tracking-[.18em] text-[#D9B978]">{String(step.step).padStart(2, "0")}</span><span className="h-px w-12 bg-gradient-to-r from-[#D9B978]/60 to-transparent transition-all group-hover:w-20" /></div>
          <h3 className="text-lg font-semibold leading-snug text-[#F4F2EE]">{step.title.replace(/\s*&\s*/g, " and ")}</h3><p className="mt-2.5 text-sm leading-6 text-[#A6A6B0]">{step.description}</p>
        </li>)}</ol>
      </div>
    </section>

    {founder && <section className="site-section bg-[#111115]/50"><div className="site-container"><FounderDeliverySection founder={founder} projects={[]} compact /></div></section>}

    {testimonials.length > 0 && <section className="site-container site-section">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow">Client feedback</p><h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#F4F2EE] sm:text-4xl">What clients have shared.</h2></div><Link href="/work" className="text-sm text-[#D9B978] hover:text-[#F4F2EE]">Explore related work <ArrowRight aria-hidden="true" className="inline h-4 w-4" /></Link></div>
      <div className="grid gap-4 md:grid-cols-3">{testimonials.map((item: any) => {
        const projectHref = projectHrefForTestimonial(item, projects);
        return <article key={String(item._id)} className="surface-card flex flex-col justify-between p-6"><blockquote className="text-sm leading-7 text-[#D8D7D2]">“{item.content}”</blockquote><div className="mt-7 border-t border-white/10 pt-4"><p className="text-sm font-semibold text-[#F4F2EE]">{item.clientName}</p><p className="mt-1 text-xs text-[#A6A6B0]">{[item.position, item.company].filter(Boolean).join(" · ")}</p>{projectHref && <Link href={projectHref} className="mt-3 inline-flex items-center gap-1 text-xs text-[#D9B978]">Related case study <ArrowUpRight aria-hidden="true" className="h-3 w-3" /></Link>}</div></article>;
      })}</div>
    </section>}

    {featuredProducts.length > 0 && <section className="site-section bg-[#111115]/60"><div className="site-container">
      <div className="mb-8 flex items-end justify-between gap-4"><div><p className="eyebrow">Products</p><h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#F4F2EE]">Useful tools, built from real needs.</h2></div><Link href="/products" className="text-sm text-[#D9B978] hover:text-[#F4F2EE]">All products <ArrowRight aria-hidden="true" className="inline h-4 w-4" /></Link></div>
      <div className="grid gap-4 md:grid-cols-2">{featuredProducts.map((product: any) => <article key={product.slug} className="surface-card flex flex-col p-6 sm:p-8">{product.image && <div className="mb-6 aspect-[16/8] overflow-hidden rounded-xl border border-white/10 bg-[#09090B]"><img src={product.image} alt={product.title} className="h-full w-full object-cover" loading="lazy" /></div>}<p className="text-xs text-[#A6A6B0]">{product.category}</p><h3 className="mt-2 text-2xl font-semibold text-[#F4F2EE]">{product.title}</h3>{product.tagline && <p className="mt-2 text-sm text-[#D9B978]">{product.tagline}</p>}<p className="mt-3 text-sm leading-6 text-[#A6A6B0]">{product.summary}</p><Link href={`/products/${product.slug}`} className="mt-auto inline-flex min-h-11 items-center gap-2 pt-5 text-sm text-[#F4F2EE] hover:text-[#D9B978]">Explore product <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></Link></article>)}</div>
      {labProducts.length > 0 && <p className="mt-6 text-sm text-[#A6A6B0]">Experiments and prototypes: {labProducts.map((product: any, index: number) => <span key={product.slug}>{index > 0 && " · "}<Link href={`/products/${product.slug}`} className="text-[#D9B978] hover:text-[#F4F2EE]">{product.title} (Labs)</Link></span>)}</p>}
    </div></section>}

    <section className="site-section"><div className="site-container grid gap-8 rounded-3xl border border-white/10 bg-[#131317]/85 p-7 sm:p-10 lg:grid-cols-12 lg:items-center lg:p-14"><div className="lg:col-span-8"><p className="eyebrow">Start with the problem</p><h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-[#F4F2EE] sm:text-5xl">Tell us what’s slowing your team down.</h2><p className="mt-4 max-w-2xl text-sm leading-6 text-[#A6A6B0]">Share how work gets done today. We’ll review your brief and follow up to discuss the next useful step.</p></div><div className="lg:col-span-4 lg:flex lg:justify-end"><Link href="/contact" className="btn-primary inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold sm:w-auto">Start a project <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></Link></div></div></section>
  </div>;
}
