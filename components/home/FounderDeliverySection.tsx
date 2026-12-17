import Link from "next/link";
import { ArrowUpRight, BriefcaseBusiness, Code2, ExternalLink, FolderKanban, ShieldCheck } from "lucide-react";
import { TiltCard } from "@/components/ui/TiltCard";

interface FounderDeliverySectionProps {
  founder: any;
  projects?: any[];
}

function formatMetric(metric: any) {
  if (typeof metric === "string") return metric;
  if (metric?.label && metric?.value) return `${metric.label}: ${metric.value}`;
  return String(metric?.value || metric?.label || "");
}

export function FounderDeliverySection({ founder, projects = [] }: FounderDeliverySectionProps) {
  if (!founder) return null;

  const skills = (founder.skills || []).map((skill: any) => skill.name).filter(Boolean);
  const specializations = skills.length > 0 ? skills.slice(0, 6) : (founder.technologies || []).slice(0, 6);
  const experience = founder.experience || [];
  const achievements = founder.achievements || [];

  return (
    <section className="py-24 border-t border-white/10 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12 space-y-3">
          <span className="text-xs font-mono tracking-widest text-emerald-400 uppercase font-semibold flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            // Engineering Leadership
          </span>
          <h2 className="text-3xl sm:text-5xl font-bold text-white tracking-tight text-chrome">
            Founder-Led Technical Delivery
          </h2>
          <p className="text-neutral-400 text-base sm:text-lg leading-relaxed font-sans">
            {founder.tagline || founder.bio}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5">
            <TiltCard maxTilt={5} glareOpacity={0.14}>
              <div className="p-7 sm:p-9 rounded-3xl border border-white/15 bg-neutral-900/60 backdrop-blur-2xl space-y-6 shadow-2xl">
                <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden border border-white/20 bg-neutral-950 shrink-0">
                    <img src={founder.avatar || "/assets/images/placeholder.webp"} alt={founder.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-xs font-mono text-emerald-400 uppercase tracking-widest font-semibold">
                        {founder.availability?.label || "Founder & Architect"}
                      </span>
                    </div>
                    <h3 className="text-2xl font-bold text-white mt-1">{founder.name}</h3>
                    <p className="text-xs font-mono text-cyan-300 mt-0.5">{founder.title}</p>
                    {founder.location && <p className="text-xs text-neutral-500 mt-1">{founder.location}</p>}
                  </div>
                </div>

                {founder.bio && <p className="text-sm text-neutral-300 leading-relaxed font-sans">{founder.bio}</p>}

                <div className="grid grid-cols-3 gap-2 border-y border-white/10 py-4">
                  <div className="text-center"><div className="text-xl font-bold font-mono text-white">{projects.length}</div><div className="text-[9px] font-mono uppercase tracking-wider text-neutral-500">Public builds</div></div>
                  <div className="text-center"><div className="text-xl font-bold font-mono text-white">{skills.length || (founder.technologies || []).length}</div><div className="text-[9px] font-mono uppercase tracking-wider text-neutral-500">Capabilities</div></div>
                  <div className="text-center"><div className="text-xl font-bold font-mono text-white">{experience.length}</div><div className="text-[9px] font-mono uppercase tracking-wider text-neutral-500">Roles</div></div>
                </div>

                {specializations.length > 0 && <div className="space-y-3">
                  <div className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Core Specializations</div>
                  <div className="flex flex-wrap gap-2">
                    {specializations.map((item: string) => <span key={item} className="px-2.5 py-1 rounded-lg text-[10px] font-mono bg-white/5 text-neutral-200 border border-white/10">{item}</span>)}
                  </div>
                </div>}

                <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                  <Link href={`/p/${founder.slug}`} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black font-mono text-xs font-semibold uppercase tracking-wider hover:bg-neutral-200 transition-colors">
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

          <div className="lg:col-span-7 space-y-6">
            {projects.length > 0 ? <div className="rounded-3xl border border-white/10 bg-neutral-900/35 p-6 sm:p-8">
              <div className="flex items-center justify-between gap-4 mb-5">
                <div><span className="text-[10px] font-mono uppercase tracking-widest text-cyan-300">Portfolio signals</span><h3 className="mt-1 text-lg font-bold text-white">Selected delivery</h3></div>
                <FolderKanban className="h-5 w-5 text-cyan-300" />
              </div>
              <div className="space-y-3">
                {projects.slice(0, 4).map((project: any, index: number) => {
                  const title = project.title;
                  const metrics = (project.metrics || []).map(formatMetric).filter(Boolean).slice(0, 2);
                  const stack = (project.technologies || []).slice(0, 4);
                  return <article key={`${title}-${index}`} className="rounded-2xl border border-white/10 bg-black/20 p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0"><h4 className="font-semibold text-white">{title}</h4><p className="mt-1 text-xs leading-relaxed text-neutral-400 line-clamp-2">{project.description || project.summary}</p></div>
                      {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer" aria-label={`Open ${title}`} className="rounded-lg border border-white/10 p-2 text-neutral-400 hover:text-cyan-200"><ExternalLink className="h-3.5 w-3.5" /></a>}
                    </div>
                    {metrics.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{metrics.map((metric: string) => <span key={metric} className="rounded-lg border border-emerald-400/15 bg-emerald-400/[0.05] px-2 py-1 text-[10px] font-mono text-emerald-200">{metric}</span>)}</div>}
                    {stack.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{stack.map((technology: string) => <span key={technology} className="text-[9px] font-mono text-neutral-500">{technology}</span>)}</div>}
                  </article>;
                })}
              </div>
            </div> : <div className="rounded-3xl border border-white/10 bg-neutral-900/35 p-6 sm:p-8">
              <h3 className="text-lg font-bold text-white">Delivery experience</h3>
              <div className="mt-5 space-y-4">{experience.slice(0, 3).map((role: any, index: number) => <div key={`${role.company}-${index}`} className="border-l border-cyan-300/30 pl-4"><div className="text-sm font-semibold text-white">{role.role} · {role.company}</div><div className="text-[10px] font-mono text-cyan-200">{role.period}</div><p className="mt-1 text-xs leading-relaxed text-neutral-400">{role.description}</p></div>)}</div>
            </div>}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl border border-white/10 bg-neutral-900/30 space-y-2">
                <div className="text-sm font-bold text-white flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-400" /> Direct technical accountability</div>
                <p className="text-xs text-neutral-400 leading-relaxed">The founder profile and work history reflect direct architectural ownership from discovery through delivery.</p>
              </div>
              <div className="p-5 rounded-2xl border border-white/10 bg-neutral-900/30 space-y-2">
                <div className="text-sm font-bold text-white flex items-center gap-2"><BriefcaseBusiness className="w-4 h-4 text-cyan-400" /> Founder’s engineering profile</div>
                <p className="text-xs text-neutral-400 leading-relaxed">See the full experience, credentials, capabilities, and case studies in the live public portfolio.</p>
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
