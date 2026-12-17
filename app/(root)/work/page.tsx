import Link from "next/link";
import { Metadata } from "next";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { getPublishedProjects } from "@/lib/actions/project.actions";
import PublicPageIntro from "@/components/shared/PublicPageIntro";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Selected work — RIZMEC",
  description: "A selection of published software and platform case studies by RIZMEC.",
  alternates: { canonical: "https://rizmec.com/work" },
};

export default async function WorkCatalogPage() {
  const res = await getPublishedProjects();
  const projects = res.success ? res.data : [];
  return <div className="site-container space-y-14 pb-24 pt-32 sm:pt-40">
    <PublicPageIntro eyebrow="Selected work" title="Software that starts with a real operating problem." description="Browse published project details to see the challenge, what was built and the outcomes recorded for each engagement." />
    {projects.length ? <div className="space-y-5">{projects.map((project: any, index: number) => <article key={project.slug} className="grid overflow-hidden rounded-2xl border border-white/10 bg-[#131317] lg:grid-cols-12">
      <div className={`relative min-h-[240px] bg-[#09090B] lg:col-span-5 ${index % 2 ? "lg:order-2" : ""}`}><img src={project.thumbnail} alt={`${project.title} project preview`} loading="lazy" className="absolute inset-0 h-full w-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/55 to-transparent" /></div>
      <div className={`flex flex-col justify-center p-6 sm:p-9 lg:col-span-7 ${index % 2 ? "lg:order-1" : ""}`}>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#A6A6B0]"><span>{project.industry}</span>{project.clientName && <span>{project.clientName}</span>}</div>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#F4F2EE] sm:text-3xl">{project.title}</h2>
        <p className="mt-3 text-sm leading-6 text-[#A6A6B0]">{project.challenge || project.summary}</p>
        {project.solution && <p className="mt-3 text-sm leading-6 text-[#D8D7D2]">{project.solution}</p>}
        {project.results && <p className="mt-4 flex gap-2 text-sm leading-6 text-[#D9B978]"><Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0" />{project.results}</p>}
        {!!project.metrics?.length && <ul className="mt-5 flex flex-wrap gap-2">{project.metrics.map((metric: any) => <li key={metric.label} className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-[#D8D7D2]"><strong className="text-[#F4F2EE]">{metric.value}</strong> {metric.label}</li>)}</ul>}
        {!!project.technologies?.length && <p className="mt-4 text-xs text-[#777780]">{project.technologies.join(" · ")}</p>}
        <Link href={`/work/${project.slug}`} className="mt-6 inline-flex min-h-11 w-fit items-center gap-2 text-sm font-medium text-[#F4F2EE] hover:text-[#D9B978]">Read case study <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></Link>
      </div>
    </article>)}</div> : <div className="rounded-2xl border border-white/10 bg-[#131317] p-8"><p className="text-[#A6A6B0]">Published case studies will appear here.</p></div>}
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8"><p className="text-sm text-[#A6A6B0]">Have a similar problem to solve?</p><Link href="/contact" className="inline-flex min-h-11 items-center gap-2 text-sm text-[#D9B978] hover:text-[#F4F2EE]">Start a conversation <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></div>
  </div>;
}
