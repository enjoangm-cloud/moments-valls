"use client";

import { useRef, useSyncExternalStore } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useReducedMotionSafe } from "@/lib/use-reduced-motion";

/**
 * Titular que "puja" línia a línia lligat a l'scroll (no es dispara: avança i retrocedeix amb el dit).
 * Inspirat en el ScrollFloat de React Bits, però amb Motion (sense GSAP) per no afegir pes.
 * El text és al HTML des del servidor; l'animació només s'arma un cop hidratat i sense reduced-motion.
 */
function Line({ text, i, progress, armed, className }: { text: string; i: number; progress: MotionValue<number>; armed: boolean; className?: string }) {
  const start = i * 0.16;
  const y = useTransform(progress, [start, start + 0.55], [44, 0], { clamp: true });
  const opacity = useTransform(progress, [start, start + 0.4], [0, 1], { clamp: true });
  const rotate = useTransform(progress, [start, start + 0.55], [2.2, 0], { clamp: true });
  return (
    <motion.span className={className} style={armed ? { y, opacity, rotate, transformOrigin: "0% 100%" } : undefined}>
      {text}{" "}
    </motion.span>
  );
}

const subscribeNone = () => () => {};

export function ScrollFloatLines({ lines, lineClassName }: { lines: readonly string[]; lineClassName?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const still = useReducedMotionSafe();
  // false al servidor i a la hidratació, true ja al client: l'animació només s'arma un cop hidratat
  const mounted = useSyncExternalStore(subscribeNone, () => true, () => false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.96", "start 0.45"] });
  const armed = mounted && !still;
  return (
    <span ref={ref} className="sfloat">
      {lines.map((line, i) => (
        <Line key={line} text={line} i={i} progress={scrollYProgress} armed={armed} className={lineClassName} />
      ))}
    </span>
  );
}
