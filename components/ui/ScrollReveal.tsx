"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Performance-first scroll reveal.
 *
 * Content is rendered visible by default, so first paint is never delayed or
 * hidden (Speed Index safe). Only once JavaScript is running does the
 * `reveal-ready` class hide elements that are still below the fold. Elements
 * already inside the first viewport are revealed synchronously in the same
 * task, so the browser never paints a hidden state for them.
 *
 * Pair with the `data-reveal` attribute (optionally `data-reveal="left"`,
 * `"right"` or `"scale"`).
 */
export default function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    document.documentElement.classList.add("reveal-ready");

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 },
    );

    const scan = () => {
      const viewportHeight = window.innerHeight;
      document
        .querySelectorAll<HTMLElement>("[data-reveal]:not(.is-revealed)")
        .forEach((el) => {
          if (el.getBoundingClientRect().top < viewportHeight) {
            el.classList.add("is-revealed");
          } else {
            observer.observe(el);
          }
        });
    };

    scan();

    // Pick up elements added by client-side navigation or deferred rendering.
    let frame = 0;
    const mutationObserver = new MutationObserver(() => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        scan();
      });
    });
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      mutationObserver.disconnect();
      observer.disconnect();
    };
  }, [pathname]);

  return null;
}
