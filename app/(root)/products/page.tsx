import Link from "next/link";
import { Metadata } from "next";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getProducts } from "@/lib/actions/product.actions";
import PublicPageIntro from "@/components/shared/PublicPageIntro";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Products — RIZMEC",
  description: "Explore published products, platforms and prototypes from RIZMEC.",
  alternates: { canonical: "https://rizmec.com/products" },
};

export default async function ProductsCatalogPage() {
  const res = await getProducts({ published: true });
  const products = res.success ? res.data : [];
  const labs = products.filter((product: any) => /satire|game|lab/i.test(`${product.title} ${product.category} ${product.slug}`));
  const platforms = products.filter((product: any) => !labs.includes(product));
  return <div className="site-container space-y-14 pb-24 pt-32 sm:pt-40">
    <PublicPageIntro eyebrow="Products" title="Tools and platforms built from practical needs." description="Explore the published products and platform work managed by the RIZMEC team." />
    {platforms.length ? <div className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:grid-cols-2">{platforms.map((product: any, index: number) => <article key={product.slug} className="flex flex-col bg-[#111115] p-6 sm:p-8 lg:p-10">
      {product.image && <div className="mb-6 aspect-[16/8] overflow-hidden rounded-xl border border-white/10 bg-[#09090B]"><img src={product.image} alt={`${product.title} product preview`} className="h-full w-full object-cover" loading="lazy" /></div>}
      <div className="flex items-center justify-between text-xs text-[#A6A6B0]"><span>{product.category}</span><span className="font-mono text-[#777780]">0{index + 1}</span></div>
      <h2 className="mt-4 text-2xl font-semibold tracking-tight text-[#F4F2EE]">{product.title}</h2>
      {product.tagline && <p className="mt-2 text-sm text-[#D9B978]">{product.tagline}</p>}
      <p className="mt-4 text-sm leading-6 text-[#A6A6B0]">{product.summary}</p>
      {product.features?.length > 0 && <ul className="mt-5 space-y-2 border-t border-white/10 pt-5">{product.features.slice(0, 4).map((feature: string) => <li key={feature} className="text-sm text-[#D8D7D2]">{feature}</li>)}</ul>}
      {!!product.techStack?.length && <p className="mt-5 text-xs text-[#777780]">{product.techStack.join(" · ")}</p>}
      <div className="mt-auto flex flex-wrap items-center gap-5 pt-7">{product.url && <a href={product.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm text-[#A6A6B0] hover:text-[#F4F2EE]">Visit live product <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></a>}<Link href={`/products/${product.slug}`} className="inline-flex min-h-11 items-center gap-2 text-sm text-[#D9B978] hover:text-[#F4F2EE]">Product details <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></div>
    </article>)}</div> : <div className="rounded-2xl border border-white/10 bg-[#131317] p-8 text-[#A6A6B0]">Published products will appear here.</div>}
    {labs.length > 0 && <section className="border-t border-white/10 pt-8"><p className="eyebrow">Labs</p><h2 className="mt-2 text-xl font-semibold text-[#F4F2EE]">Experiments and prototypes</h2><div className="mt-4 flex flex-wrap gap-3">{labs.map((product: any) => <Link key={product.slug} href={`/products/${product.slug}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-4 text-sm text-[#D8D7D2] hover:border-[#D9B978]/50 hover:text-[#F4F2EE]">{product.title}<ArrowUpRight aria-hidden="true" className="h-4 w-4" /></Link>)}</div></section>}
  </div>;
}
