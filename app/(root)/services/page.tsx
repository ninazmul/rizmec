import Link from "next/link";
import { Metadata } from "next";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getServices } from "@/lib/actions/service.actions";
import PublicPageIntro from "@/components/shared/PublicPageIntro";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Services — RIZMEC",
  description: "Business software, web platforms, workflow automation and ongoing engineering support from RIZMEC.",
  alternates: { canonical: "https://rizmec.com/services" },
};

export default async function ServicesCatalogPage() {
  const res = await getServices({ published: true });
  const services = res.success ? res.data : [];
  return <div className="site-container space-y-16 pb-24 pt-32 sm:pt-40">
    <PublicPageIntro eyebrow="Services" title="Software shaped around the way your business works." description="Explore the services RIZMEC currently offers. Each engagement starts with understanding the work, the people involved and the systems you already use." />
    {services.length > 0 ? <div className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:grid-cols-2">
      {services.map((service: any, index: number) => <article key={service.slug} className="flex flex-col bg-[#111115] p-6 sm:p-8 lg:p-10">
        <p className="font-mono text-xs text-[#777780]">0{index + 1}</p>
        <h2 className="mt-5 text-2xl font-semibold tracking-tight text-[#F4F2EE]">{service.title}</h2>
        {service.tagline && <p className="mt-2 text-sm text-[#D9B978]">{service.tagline}</p>}
        <p className="mt-4 text-sm leading-6 text-[#A6A6B0]">{service.shortDescription}</p>
        {service.features?.length > 0 && <ul className="mt-6 space-y-3 border-t border-white/10 pt-5">{service.features.slice(0, 3).map((feature: any) => <li key={feature.title} className="text-sm"><span className="font-medium text-[#F4F2EE]">{feature.title}</span>{feature.description && <span className="mt-1 block text-xs leading-5 text-[#A6A6B0]">{feature.description}</span>}</li>)}</ul>}
        {!!service.technologies?.length && <p className="mt-5 text-xs text-[#777780]">{service.technologies.slice(0, 6).join(" · ")}</p>}
        <Link href={`/services/${service.slug}`} className="mt-auto inline-flex min-h-11 items-center gap-2 pt-6 text-sm font-medium text-[#D9B978] hover:text-[#F4F2EE]">View service details <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
      </article>)}
    </div> : <p className="rounded-2xl border border-white/10 bg-[#131317] p-8 text-[#A6A6B0]">Service details are being updated. Contact us to discuss your project.</p>}
    <div className="flex flex-col justify-between gap-5 rounded-2xl border border-white/10 bg-[#131317] p-6 sm:flex-row sm:items-center sm:p-8"><div><p className="text-lg font-medium text-[#F4F2EE]">Need help deciding where to start?</p><p className="mt-1 text-sm text-[#A6A6B0]">Tell us what is slowing your team down.</p></div><Link href="/contact" className="inline-flex min-h-11 items-center gap-2 text-sm text-[#D9B978] hover:text-[#F4F2EE]">Talk through your project <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></Link></div>
  </div>;
}
