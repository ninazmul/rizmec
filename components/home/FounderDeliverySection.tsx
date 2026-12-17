import Link from "next/link";
import { ArrowUpRight, BriefcaseBusiness, Code2, ShieldCheck } from "lucide-react";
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
        <div className="max-w-3xl mb-7 space-y-2">
          <span className="text-xs font-mono tracking-widest text-emerald-400 uppercase font-semibold flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            // Engineering Leadership
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight text-chrome">
            Founder-Led Technical Delivery
          </h2>
          <p className="text-sm sm:text-base text-neutral-400 leading-relaxed font-sans line-clamp-2">
            {founder.tagline || founder.bio}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5">
            <TiltCard maxTilt={5} glareOpacity={0.14}>
              <div className="p-5 sm:p-6 rounded-2xl border border-white/15 bg-neutral-900/60 backdrop-blur-2xl space-y-4 shadow-xl">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl overflow-hidden border border-white/20 bg-neutral-950 shrink-0">
                    <img src={founder.avatar || "/assets/images/placeholder.webp"} alt={founder.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-xs font-mono text-emerald-400 uppercase tracking-widest font-semibold">
                        {founder.availability?.label || "Founder & Architect"}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-white mt-1">{founder.name}</h3>
                    <p className="text-[11px] font-mono text-cyan-300 mt-0.5 line-clamp-1">{founder.title}</p>
                    {founder.location && <p className="text-[11px] text-neutral-500 mt-1">{founder.location}</p>}
                  </div>
                </div>

                {founder.bio && <p className="text-xs text-neutral-300 leading-relaxed font-sans line-clamp-3">{founder.bio}</p>}

                <div className="grid grid-cols-3 gap-2 border-y border-white/10 py-3">
                  <div className="text-center"><div className="text-xl font-bold font-mono text-white">{projects.length}</div><div className="text-[9px] font-mono uppercase tracking-wider text-neutral-500">Public builds</div></div>
                  <div className="text-center"><div className="text-xl font-bold font-mono text-white">{skills.length || (founder.technologies || []).length}</div><div className="text-[9px] font-mono uppercase tracking-wider text-neutral-500">Capabilities</div></div>
                  <div className="text-center"><div className="text-xl font-bold font-mono text-white">{experience.length}</div><div className="text-[9px] font-mono uppercase tracking-wider text-neutral-500">Roles</div></div>
                </div>

                {specializations.length > 0 && <div className="space-y-2">
                  <div className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider">Core Specializations</div>
                  <div className="flex flex-wrap gap-2">
                    {specializations.slice(0, 4).map((item: string) => <span key={item} className="px-2 py-1 rounded-md text-[9px] font-mono bg-white/5 text-neutral-200 border border-white/10">{item}</span>)}
                  </div>
                </div>}

                <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                  <Link href={`/p/${founder.slug}`} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-black font-mono text-[10px] font-semibold uppercase tracking-wider hover:bg-neutral-200 transition-colors">
                    <span>View Founder Dossier</span><ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                  <div className="flex items-center gap-3 text-xs font-mono text-neutral-400">
                    {founder.socialLinks?.github && <a href={founder.socialLinks.github} target="_blank" rel="noreferrer" className="hover:text-white transition-colors">GitHub</a>}
                    {founder.socialLinks?.github && founder.socialLinks?.linkedin && <span>/</span>}
                    {founder.socialLinks?.linkedin && <a href={founder.socialLinks.linkedin} target="_blank" rel="noreferrer" className="hover:text-white transition-colors">LinkedIn</a>}
                  </div>
                </div>
              </div>
            </TiltCard>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-xl border border-white/10 bg-neutral-900/30 space-y-1.5">
                <div className="text-sm font-bold text-white flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-400" /> Direct technical accountability</div>
                <p className="text-[11px] text-neutral-400 leading-relaxed">Direct involvement from discovery through delivery.</p>
              </div>
              <div className="p-3 rounded-xl border border-white/10 bg-neutral-900/30 space-y-1.5">
                <div className="text-sm font-bold text-white flex items-center gap-2"><BriefcaseBusiness className="w-4 h-4 text-cyan-400" /> Founder’s engineering profile</div>
                <p className="text-[11px] text-neutral-400 leading-relaxed">Experience, credentials, capabilities, and case studies.</p>
                <Link href={`/p/${founder.slug}#experience`} className="inline-flex items-center gap-1 text-[10px] font-mono text-cyan-200 hover:text-white">Explore experience <Code2 className="h-3 w-3" /></Link>
              </div>
            </div>

            {achievements.length > 0 && <p className="text-xs leading-relaxed text-neutral-500">{achievements[0]}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
