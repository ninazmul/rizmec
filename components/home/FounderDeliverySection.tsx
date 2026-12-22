import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { TiltCard } from "@/components/ui/TiltCard";

interface FounderDeliverySectionProps {
  founder: any;
  projects?: any[];
}

export function FounderDeliverySection({ founder, projects = [] }: FounderDeliverySectionProps) {
  if (!founder) return null;

  const skills = (founder.skills || []).map((skill: any) => skill.name).filter(Boolean);
  const specializations = skills.length > 0 ? skills.slice(0, 6) : (founder.technologies || []).slice(0, 6);
  const experience = founder.experience || [];
  const achievements = founder.achievements || [];

  return (
    <section className="py-14 sm:py-16 border-t border-white/10 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div data-reveal className="mb-7 flex flex-col md:flex-row md:items-end md:justify-between gap-3">
          <div>
            <span className="text-[10px] font-mono tracking-widest text-emerald-400 uppercase font-semibold flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              // Engineering Leadership
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight text-chrome mt-1">
              Founder-Led Technical Delivery
            </h2>
          </div>
          <p className="text-sm text-neutral-400 leading-relaxed font-sans max-w-xl line-clamp-2">
            {founder.tagline || founder.bio}
          </p>
        </div>

        <TiltCard data-reveal maxTilt={3} glareOpacity={0.08}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 rounded-2xl border border-white/15 bg-neutral-900/45 p-5 sm:p-7 backdrop-blur-xl">
            <div className="lg:col-span-4 flex items-center gap-4 lg:border-r lg:border-white/10 lg:pr-7">
              <div className="w-16 h-16 rounded-xl overflow-hidden border border-white/20 bg-neutral-950 shrink-0">
                <img src={founder.avatar || "/assets/images/placeholder.webp"} alt={founder.name} className="w-full h-full object-cover" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[9px] font-mono text-emerald-400 uppercase tracking-widest font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {founder.availability?.label || "Founder & Architect"}
                </div>
                <h3 className="text-lg font-bold text-white mt-1">{founder.name}</h3>
                <p className="text-[10px] font-mono text-cyan-300 mt-0.5 line-clamp-1">{founder.title}</p>
                {founder.location && <p className="text-[10px] text-neutral-500 mt-1">{founder.location}</p>}
              </div>
            </div>

            <div className="lg:col-span-8 space-y-4">
              <div className="grid grid-cols-3 gap-3 border-b border-white/10 pb-4">
                <div><div className="text-xl font-bold font-mono text-white">{projects.length}</div><div className="text-[9px] font-mono uppercase tracking-wider text-neutral-500">Public builds</div></div>
                <div><div className="text-xl font-bold font-mono text-white">{skills.length || (founder.technologies || []).length}</div><div className="text-[9px] font-mono uppercase tracking-wider text-neutral-500">Capabilities</div></div>
                <div><div className="text-xl font-bold font-mono text-white">{experience.length}</div><div className="text-[9px] font-mono uppercase tracking-wider text-neutral-500">Roles</div></div>
              </div>
              {founder.bio && <p className="text-xs text-neutral-300 leading-relaxed font-sans line-clamp-2">{founder.bio}</p>}
              {specializations.length > 0 && <div className="flex flex-wrap gap-1.5">
                {specializations.slice(0, 4).map((item: string) => <span key={item} className="px-2 py-1 rounded-md text-[9px] font-mono bg-white/5 text-neutral-200 border border-white/10">{item}</span>)}
              </div>}
              {achievements.length > 0 && <p className="text-[10px] text-neutral-500 leading-relaxed line-clamp-1">{achievements[0]}</p>}
              <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                <Link href={`/p/${founder.slug}`} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-black font-mono text-[10px] font-semibold uppercase tracking-wider hover:bg-neutral-200 transition-colors">
                  <span>View Founder Dossier</span><ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
                <div className="flex items-center gap-3 text-[10px] font-mono text-neutral-400">
                  {founder.socialLinks?.github && <a href={founder.socialLinks.github} target="_blank" rel="noreferrer" className="hover:text-white transition-colors">GitHub</a>}
                  {founder.socialLinks?.github && founder.socialLinks?.linkedin && <span>/</span>}
                  {founder.socialLinks?.linkedin && <a href={founder.socialLinks.linkedin} target="_blank" rel="noreferrer" className="hover:text-white transition-colors">LinkedIn</a>}
                </div>
              </div>
            </div>
          </div>
        </TiltCard>
      </div>
    </section>
  );
}
