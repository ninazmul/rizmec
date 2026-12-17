"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import RizmecLogo from "./RizmecLogo";

const navLinks = [
  { label: "Services", href: "/services" },
  { label: "Work", href: "/work" },
  { label: "Products", href: "/products" },
  { label: "About", href: "/about" },
];

export default function PublicHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const linkClass = (href: string) =>
    `rounded-full px-3.5 py-2 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9B978] ${
      pathname === href || pathname?.startsWith(`${href}/`)
        ? "text-[#F4F2EE]"
        : "text-[#A6A6B0] hover:text-[#F4F2EE]"
    }`;

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors ${scrolled ? "border-b border-white/10 bg-[#09090B]/90 backdrop-blur-xl" : "bg-transparent"}`}>
      <div className="site-container flex h-[76px] items-center justify-between gap-6">
        <RizmecLogo href="/" className="shrink-0" variant="white" size="md" showWordmark />

        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => <Link key={link.href} href={link.href} className={linkClass(link.href)}>{link.label}</Link>)}
        </nav>

        <div className="hidden items-center gap-5 md:flex">
          <Link href="/dashboard" target="_blank" className="text-sm text-[#A6A6B0] transition-colors hover:text-[#F4F2EE]">Client portal</Link>
          <Link href="/contact" className="btn-primary inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold">
            Start a project <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>

        <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="mobile-navigation" aria-label={open ? "Close navigation" : "Open navigation"} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-[#F4F2EE] transition-colors hover:bg-white/5 md:hidden">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && <div id="mobile-navigation" className="fixed inset-0 top-[76px] z-40 flex min-h-[calc(100dvh-76px)] flex-col border-t border-white/10 bg-[#09090B]/98 px-6 pb-8 pt-8 backdrop-blur-2xl md:hidden">
        <nav aria-label="Mobile navigation" className="flex flex-col">
          {navLinks.map((link, index) => <Link key={link.href} href={link.href} className="flex min-h-16 items-center justify-between border-b border-white/10 text-2xl font-medium text-[#F4F2EE]" onClick={() => setOpen(false)}><span>{link.label}</span><span className="font-mono text-xs text-[#777780]">0{index + 1}</span></Link>)}
        </nav>
        <div className="mt-auto space-y-4 pt-8">
          <Link href="/dashboard" onClick={() => setOpen(false)} className="block py-3 text-sm text-[#A6A6B0]">Client portal</Link>
          <Link href="/contact" onClick={() => setOpen(false)} className="btn-primary flex min-h-12 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold">Start a project <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></Link>
        </div>
      </div>}
    </header>
  );
}
