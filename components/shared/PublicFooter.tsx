import Link from "next/link";
import { ArrowUpRight, MapPin, Sparkles } from "lucide-react";
import RizmecLogo from "./RizmecLogo";
import { CopyCodeButton } from "./CopyCodeButton";

const groups = [
  { title: "Explore", links: [{ label: "Services", href: "/services" }, { label: "Work", href: "/work" }, { label: "Products", href: "/products" }, { label: "About", href: "/about" }] },
  { title: "Company", links: [{ label: "Founder profile", href: "/p/ninazmul" }, { label: "Contact", href: "/contact" }, { label: "Client portal", href: "/dashboard" }] },
  { title: "Legal", links: [{ label: "Privacy", href: "/privacy" }, { label: "Terms", href: "/terms" }, { label: "Security", href: "/security" }] },
];

export default function PublicFooter() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-[#09090B]/60">
      <div className="site-container py-14 sm:py-16">
        <div className="grid gap-12 border-b border-white/10 pb-12 md:grid-cols-12">
          <div className="space-y-5 md:col-span-5">
          <RizmecLogo variant="white" size="md" showWordmark />
            <p className="max-w-sm text-sm leading-6 text-[#A6A6B0]">Founder-led engineering for business platforms, software systems, and workflow automation.</p>
            <a href="mailto:hello@rizmec.com" className="inline-flex min-h-11 items-center gap-2 text-sm text-[#F4F2EE] hover:text-[#D9B978]">hello@rizmec.com <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></a>
            <div className="flex gap-3 pt-1 text-sm">
              <a className="rounded-full border border-white/15 px-4 py-2 text-[#A6A6B0] hover:border-white/30 hover:text-[#F4F2EE]" href="https://github.com/rizmec" target="_blank" rel="noreferrer">GitHub</a>
              <a className="rounded-full border border-white/15 px-4 py-2 text-[#A6A6B0] hover:border-white/30 hover:text-[#F4F2EE]" href="https://www.linkedin.com/company/rizmec" target="_blank" rel="noreferrer">LinkedIn</a>
              <a className="rounded-full border border-white/15 px-4 py-2 text-[#A6A6B0] hover:border-white/30 hover:text-[#F4F2EE]" href="https://x.com/rizmec_tech" target="_blank" rel="noreferrer">X</a>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            {groups.map((group) => <div key={group.title}>
              <h2 className="mb-4 text-sm font-semibold text-[#F4F2EE]">{group.title}</h2>
              <ul className="space-y-3">{group.links.map((link) => <li key={link.href}><Link href={link.href} className="text-sm text-[#A6A6B0] transition-colors hover:text-[#F4F2EE]">{link.label}</Link></li>)}</ul>
            </div>)}
          </div>
        </div>

        <div className="flex flex-col gap-6 border-b border-white/10 py-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex items-center gap-2 text-sm text-[#A6A6B0]"><MapPin aria-hidden="true" className="h-4 w-4 text-[#D9B978]" /> Dhaka, Bangladesh · Working globally</div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#A6A6B0]">
            <a href="https://www.hostinger.com?REFERRALCODE=RIZMEC" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-[#F4F2EE]"><img src="/assets/hostinger/Badge_brand_dark_320×120.png" alt="Hostinger official partner" width="80" height="30" className="h-[30px] w-20 object-contain" /> Hosting partner</a>
            <span aria-hidden="true">·</span><span>Code <CopyCodeButton code="RIZMEC" /></span>
            <span className="hidden sm:inline" aria-hidden="true">·</span><a href="https://www.hostinger.com?REFERRALCODE=RIZMEC" target="_blank" rel="noopener noreferrer" className="text-[#D9B978] hover:text-[#F4F2EE]">Explore offer <ArrowUpRight aria-hidden="true" className="inline h-3 w-3" /></a>
          </div>
        </div>
        <div className="flex flex-col gap-3 pt-6 text-xs text-[#777780] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} RIZMEC. From algorithms to engineered intelligence.</p>
          <p className="inline-flex items-center gap-2"><Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-[#D9B978]" /> Designed and built in Bangladesh</p>
        </div>
      </div>
    </footer>
  );
}
