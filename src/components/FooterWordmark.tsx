"use client";

import { useEffect, useRef } from "react";

/**
 * Paraula gran del peu. Quan l'scroll hi arriba creix de petita a gran (escala des de la base, sense esvair-se).
 * Sense JavaScript o amb moviment reduït es veu sempre a la mida final.
 */
export function FooterWordmark({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.dataset.state = "out";
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.dataset.state = "in";
        io.disconnect();
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <p ref={ref} className="footer__wordmark" aria-hidden="true">
      <span className="footer__wordmark-in">{text}</span>
    </p>
  );
}
