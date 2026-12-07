"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Dibuixa els traços d'una il·lustració (stroke-dashoffset) en entrar al viewport, una sola vegada.
 * Sense JS o amb reduced-motion, el dibuix es veu complet.
 */
export function DrawIn({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.querySelectorAll("path").forEach((p, i) => (p as SVGPathElement).style.setProperty("--n", String(Math.min(i, 14))));
    if (el.getBoundingClientRect().top < window.innerHeight * 0.85) return;
    el.dataset.draw = "pending";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.dataset.draw = "in";
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
