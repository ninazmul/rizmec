import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface FounderDeliverySectionProps {
  founder: any;
  projects?: any[];
  compact?: boolean;
}

export default function FounderDeliverySection({ founder }: FounderDeliverySectionProps) {
  if (!founder) return null;
  const strengths = (founder.skills || []).map((skill: any) => skill.name).filter(Boolean).slice(0, 5);

  return <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
    <div className="flex items-center gap-5 sm:gap-7 lg:col-span-4">
      <img src={founder.avatar || "/assets/images/rizmec-icon.png"} alt={founder.name} className="h-24 w-24 shrink-0 rounded-2xl border border-white/15 object-cover sm:h-32 sm:w-32" loading="lazy" />
      <div><p className="eyebrow">Founder-led engineering</p><h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#F4F2EE] sm:text-3xl">{founder.name}</h2><p className="mt-1 text-sm text-[#A6A6B0]">{founder.title}</p><p className="mt-1 text-xs text-[#777780]">{founder.location}</p></div>
    </div>
    <div className="space-y-5 lg:col-span-8">
      <p className="max-w-3xl text-base leading-7 text-[#D8D7D2]">{founder.bio}</p>
      {strengths.length > 0 && <ul aria-label="Core strengths" className="flex flex-wrap gap-2">{strengths.map((item: string) => <li key={item} className="rounded-full border border-white/10 bg-white/[.025] px-3 py-1.5 text-xs text-[#A6A6B0]">{item}</li>)}</ul>}
      <Link href={`/p/${founder.slug}`} className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#D9B978] hover:text-[#F4F2EE]">Meet the founder <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></Link>
    </div>
  </div>;
}
