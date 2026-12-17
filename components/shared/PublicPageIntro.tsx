export default function PublicPageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <header className="max-w-3xl space-y-5">
    <p className="eyebrow">{eyebrow}</p>
    <h1 className="text-[clamp(2.5rem,5vw,4.5rem)] font-semibold leading-[1.02] tracking-[-.045em] text-[#F4F2EE]">{title}</h1>
    <p className="max-w-2xl text-base leading-7 text-[#A6A6B0] sm:text-lg">{description}</p>
  </header>;
}
