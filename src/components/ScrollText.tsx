"use client";

import { useEffect, useRef, useState } from "react";
import BlurText from "@/components/react-bits/BlurText/BlurText";

/**
 * Títol que es desenfoca i es resol paraula a paraula en entrar al viewport (React Bits · BlurText).
 *
 * El text es renderitza sempre com a text normal (visible sense JS i per als cercadors). Només un cop
 * hidratat, i només si encara és fora de pantalla i no hi ha reduced-motion, se substitueix per la
 * versió animada (que porta el text complet en un `sr-only`).
 */
export function ScrollText({ text, className = "", delay = 70 }: { text: string; className?: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    setAnimate(true);
  }, []);

  if (!animate) {
    return (
      <span ref={ref} className={className}>
        {text}
      </span>
    );
  }
  return <BlurText text={text} className={className} trigger="view" animateBy="words" direction="bottom" delay={delay} blur={9} distance={26} stepDuration={0.5} threshold={0.6} rootMargin="0px 0px -8% 0px" />;
}
