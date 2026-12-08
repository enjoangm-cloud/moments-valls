"use client";

import { useEffect, useRef, useState } from "react";
import { animate } from "motion/react";

interface CountUpProps {
  /** Valor final (p. ex. 4.4). El servidor (i sense JavaScript) ja el mostra tal qual. */
  value: number;
  /** Separador decimal de l'idioma: coma en català i castellà, punt en anglès. */
  decimal: "," | ".";
  /** `view` comença en entrar a pantalla; `mount` comença en carregar (després de `delay`). */
  start?: "view" | "mount";
  /** Segons d'espera abans de començar. */
  delay?: number;
  /** Segons que triga a arribar al valor final. */
  duration?: number;
  className?: string;
}

const fmt = (n: number, decimal: "," | ".") => n.toFixed(1).replace(".", decimal);

/**
 * Compta de 0,0 fins a la valoració. Decoratiu: l'etiqueta accessible amb el valor final és a part (visually-hidden),
 * així que això va amb aria-hidden. Sense moviment (prefers-reduced-motion) es veu el valor final sense comptar.
 */
export function CountUp({ value, decimal, start = "view", delay = 0, duration = 1.15, className }: CountUpProps) {
  const [text, setText] = useState(() => fmt(value, decimal));
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;
    let controls: { stop: () => void } | undefined;
    let io: IntersectionObserver | undefined;
    const run = () => {
      controls = animate(0, value, {
        duration,
        delay,
        ease: [0.16, 1, 0.3, 1],
        onUpdate: (v) => setText(fmt(v, decimal)),
        onComplete: () => setText(fmt(value, decimal)),
      });
    };
    setText(fmt(0, decimal));
    if (start === "mount") run();
    else {
      io = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return;
          io?.disconnect();
          run();
        },
        { threshold: 0.4 },
      );
      io.observe(el);
    }
    return () => {
      controls?.stop();
      io?.disconnect();
    };
  }, [value, decimal, start, delay, duration]);

  return (
    <span ref={ref} className={className} aria-hidden="true">
      {text}
    </span>
  );
}
