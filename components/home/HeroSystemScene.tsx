"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const layers = [
  { name: "Interface", detail: "Clear screens for the people who do the work.", color: "#d9b978" },
  { name: "Logic", detail: "Rules and workflows that move work forward.", color: "#afc3e0" },
  { name: "Data", detail: "Reliable records that keep every team in sync.", color: "#82aeb5" },
];

const LazyCanvas = dynamic(() => import("./HeroSystemCanvas"), { ssr: false, loading: () => null });

function ScenePoster({ activeLayer, onSelect }: { activeLayer: number; onSelect: (index: number) => void }) {
  return <div className="relative mx-auto flex aspect-[1.12/1] w-full max-w-[600px] items-center justify-center overflow-hidden rounded-[2rem] border border-white/10 bg-[#101115]/75 p-6 shadow-[0_32px_100px_-50px_rgba(93,174,200,.4)] sm:p-10">
    <div className="absolute inset-0 opacity-40" aria-hidden="true" style={{ backgroundImage: "linear-gradient(rgba(175,195,224,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(175,195,224,.08) 1px, transparent 1px)", backgroundSize: "32px 32px", maskImage: "radial-gradient(ellipse at center, black, transparent 80%)" }} />
    <div className="absolute -right-10 top-8 h-52 w-52 rounded-full bg-sky-400/10 blur-3xl" aria-hidden="true" />
    <div className="relative w-full max-w-[460px] space-y-3 [perspective:900px]" aria-label="Three layers of a business software system">
      {layers.map((layer, index) => <button key={layer.name} type="button" onClick={() => onSelect(index)} aria-pressed={activeLayer === index} className="relative block w-full rounded-xl border bg-[#151519]/95 px-5 py-4 text-left shadow-[0_24px_36px_-24px_rgba(0,0,0,.9)] transition-transform hover:translate-x-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9B978]" style={{ transform: `translateX(${index % 2 ? "14px" : "-14px"}) rotateX(4deg) rotateY(-12deg)`, borderColor: activeLayer === index ? `${layer.color}90` : "rgba(255,255,255,.15)", borderTopColor: layer.color }}>
        <span className="font-mono text-[9px] uppercase tracking-[.18em] text-white/45">Layer 0{index + 1}</span>
        <span className="mt-1 flex items-center justify-between"><span className="text-xl font-semibold text-[#F4F2EE]">{layer.name}</span><span className="flex gap-1" aria-hidden="true">{Array.from({ length: 5 }).map((_, cell) => <i key={cell} className="h-4 w-4 border border-white/15" style={{ background: cell === index + 1 ? `${layer.color}30` : "transparent" }} />)}</span></span>
      </button>)}
      <p className="pt-2 text-center text-xs text-[#A6A6B0]">{layers[activeLayer].detail}</p>
    </div>
  </div>;
}

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2") || canvas.getContext("webgl");
    const lose = context?.getExtension("WEBGL_lose_context");
    lose?.loseContext();
    return Boolean(context);
  } catch { return false; }
}

export default function HeroSystemScene() {
  const container = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [assembled, setAssembled] = useState(false);
  const [activeLayer, setActiveLayer] = useState(0);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const compactOrTouch = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const dataSaver = Boolean(connection?.saveData || connection?.effectiveType === "2g" || connection?.effectiveType === "slow-2g");
    if (reducedMotion || compactOrTouch || dataSaver || !supportsWebGL() || !container.current) return;

    const node = container.current;
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting && document.visibilityState === "visible");
      if (entry.isIntersecting) setEnabled(true);
    }, { rootMargin: "120px" });
    observer.observe(node);
    const updateVisibility = () => setVisible(document.visibilityState === "visible" && node.getBoundingClientRect().top < innerHeight && node.getBoundingClientRect().bottom > 0);
    const onScroll = () => { if (window.scrollY > window.innerHeight * .45) setAssembled(true); };
    document.addEventListener("visibilitychange", updateVisibility);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", updateVisibility); window.removeEventListener("scroll", onScroll); };
  }, []);

  return <div ref={container}>
    {enabled ? <LazyCanvas activeLayer={activeLayer} setActiveLayer={setActiveLayer} assembled={assembled} visible={visible} /> : <ScenePoster activeLayer={activeLayer} onSelect={setActiveLayer} />}
    {enabled && <div className="sr-only">Interactive scene showing how interface, logic, and data combine into a business software platform.</div>}
    <div className="mt-3 flex flex-wrap justify-center gap-2" aria-label="Select a system layer">{layers.map((layer, index) => <button key={layer.name} type="button" onClick={() => setActiveLayer(index)} aria-pressed={activeLayer === index} className={`min-h-10 rounded-full border px-3.5 text-xs transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9B978] ${activeLayer === index ? "border-[#D9B978]/40 bg-[#D9B978]/10 text-[#F4F2EE]" : "border-white/10 bg-black/20 text-white/55 hover:text-white"}`}>{layer.name}</button>)}</div>
    {enabled && <p className="mt-2 text-center text-xs text-[#A6A6B0]">{layers[activeLayer].detail}</p>}
  </div>;
}
