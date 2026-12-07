"use client";

import { useEffect, useRef } from "react";

type Props = {
  /** Valor final (es mostra tal qual sense JavaScript o amb moviment reduït). */
  value: number;
  decimals?: number;
  duration?: number;
  /** Espera abans de començar un cop l'element és visible, en ms. */
  delay?: number;
  className?: string;
};

const fmt = (n: number, decimals: number) => n.toFixed(decimals).replace(".", ",");

/**
 * Número que puja de zero fins al valor final quan es veu en pantalla (una sola vegada).
 * El valor final ja és al HTML: sense JS o amb prefers-reduced-motion no es mou res.
 * L'espai el reserva una còpia invisible del valor final, així el layout no es mou mentre compta.
 */
export function CountUp({ value, decimals = 0, duration = 1500, delay = 0, className }: Props) {
  const wrap = useRef<HTMLSpanElement>(null);
  const live = useRef<HTMLSpanElement>(null);
  const final = fmt(value, decimals);

  useEffect(() => {
    const box = wrap.current;
    const out = live.current;
    if (!box || !out) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    out.textContent = fmt(0, decimals);
    let raf = 0;
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        timer = window.setTimeout(() => {
          let t0 = 0;
          const step = (t: number) => {
            if (!t0) t0 = t;
            const p = Math.min(1, (t - t0) / duration);
            const eased = 1 - Math.pow(1 - p, 4);
            out.textContent = fmt(value * eased, decimals);
            if (p < 1) raf = requestAnimationFrame(step);
            else out.textContent = final;
          };
          raf = requestAnimationFrame(step);
        }, delay);
      },
      { threshold: 0.6 },
    );
    io.observe(box);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      out.textContent = final;
    };
  }, [value, decimals, duration, delay, final]);

  return (
    <span ref={wrap} className={className ? `countup ${className}` : "countup"}>
      <span className="countup__ghost" aria-hidden="true">
        {final}
      </span>
      <span ref={live} className="countup__live" aria-hidden="true" dangerouslySetInnerHTML={{ __html: final }} />
    </span>
  );
}
