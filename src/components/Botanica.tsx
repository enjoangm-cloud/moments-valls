"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { motion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import manifest from "@/data/botanica.manifest.json";
import { useReducedMotionSafe } from "@/lib/use-reduced-motion";

/**
 * Elements botànics fotogràfics (fons transparent) que es mouen a velocitats diferents segons l'scroll.
 * Són decoració pura: aria-hidden, sense interacció (pointer-events: none) i sense text.
 *
 * - <ScrollParallaxScene> va dins d'una secció (position: relative) i queda tallat pels seus límits.
 * - <ScrollParallaxSeam> va ENTRE dues seccions: l'element travessa la costura i és el que "connecta" les dues.
 *
 * Tot el moviment surt d'un sol progrés d'scroll (useScroll + useTransform): cap listener propi
 * ni cap re-render mentre es fa scroll. Amb prefers-reduced-motion es veu la posició de repòs, sense moviment.
 */

export type BotanicalName = keyof typeof manifest;

type Anchor = { left?: string; right?: string; top?: string; bottom?: string };

export interface BotanicalItem {
  name: BotanicalName;
  /** Ancoratge CSS dins l'escena. En una costura, `top` en px és relatiu a la línia de separació de les seccions. */
  pos: Anchor;
  /** Amplada en px o qualsevol valor CSS (p. ex. "clamp(140px, 16vw, 240px)"). */
  width: string | number;
  /** Desplaçament vertical en px al llarg del recorregut (de progrés 0 a 1). Negatiu = puja. */
  travel: [number, number];
  /** Desplaçament horitzontal en px (opcional). */
  drift?: [number, number];
  /** Rotació en graus (opcional). */
  rotate?: [number, number];
  /** Escala (opcional). */
  scale?: [number, number];
  /** Opacitat com a 4 punts de progrés [entra-inici, entra-fi, surt-inici, surt-fi]. Per defecte sempre visible. */
  fade?: [number, number, number, number];
  /** Revelat de baix cap a dalt entre dos punts de progrés (com si la flor creixés darrere del contingut). */
  reveal?: [number, number];
  /** "back": darrere del text; "front": per sobre. */
  layer?: "back" | "front";
  /** Mirall horitzontal. */
  flip?: boolean;
  /** Opacitat màxima (0-1). */
  opacity?: number;
  /** Ajustos per a mòbil: nou ancoratge i/o amplada, o amagar-lo. */
  mobile?: { pos?: Anchor; width?: string | number; hide?: boolean; travel?: [number, number] };
  /** amaga l'element a tauleta (48–63,99rem), on les columnes són massa estretes */
  hideTablet?: boolean;
}

const SEAM_PAD = 640; // px per sobre i per sota de la costura on es poden col·locar elements
const px = (v: string | number) => (typeof v === "number" ? `${v}px` : v);

function anchorVars(prefix: "" | "m", a: Anchor | undefined, seam: boolean, base: Anchor): Record<string, string> {
  const src = a ?? base;
  const out: Record<string, string> = {};
  const put = (k: "l" | "r" | "t" | "b", v: string | undefined) => {
    out[`--${prefix}${k}`] = v ?? "auto";
  };
  put("l", src.left);
  put("r", src.right);
  const top = src.top && seam && /^-?[\d.]+(px)?$/.test(src.top) ? `${SEAM_PAD + parseFloat(src.top)}px` : src.top;
  const bottom = src.bottom && seam && /^-?[\d.]+(px)?$/.test(src.bottom) ? `${SEAM_PAD - parseFloat(src.bottom)}px` : src.bottom;
  put("t", top);
  put("b", bottom);
  return out;
}

function Item({
  item,
  progress,
  seam,
  still,
  compact,
}: {
  item: BotanicalItem;
  progress: MotionValue<number>;
  seam: boolean;
  still: boolean;
  compact: boolean;
}) {
  const meta = manifest[item.name];
  const factor = compact ? 0.55 : 1;
  const travel = (compact && item.mobile?.travel) || item.travel;
  const y = useTransform(progress, [0, 1], [travel[0] * factor, travel[1] * factor]);
  const x = useTransform(progress, [0, 1], item.drift ? [item.drift[0] * factor, item.drift[1] * factor] : [0, 0]);
  const rotate = useTransform(progress, [0, 1], item.rotate ?? [0, 0]);
  const scale = useTransform(progress, [0, 1], item.scale ?? [1, 1]);
  const f = item.fade;
  const maxO = item.opacity ?? 1;
  const opacity = useTransform(progress, f ? [f[0], f[1], f[2], f[3]] : [0, 1], f ? [0, maxO, maxO, 0] : [maxO, maxO]);
  const clipPath = useTransform(
    progress,
    item.reveal ? [item.reveal[0], item.reveal[1]] : [0, 1],
    item.reveal ? ["inset(100% 0% 0% 0%)", "inset(0% 0% 0% 0%)"] : ["inset(0% 0% 0% 0%)", "inset(0% 0% 0% 0%)"],
  );

  const vars: Record<string, string> = {
    ...anchorVars("", item.pos, seam, {}),
    "--w": px(item.width),
    ...(item.mobile?.pos ? anchorVars("m", item.mobile.pos, seam, {}) : {}),
    ...(item.mobile?.width !== undefined ? { "--mw": px(item.mobile.width) } : {}),
  };
  const rest = (p: number) => {
    // posició de repòs per a reduced-motion: el punt mitjà del recorregut
    const lerp = (a: number, b: number) => a + (b - a) * p;
    return {
      transform: `translate3d(${lerp(item.drift?.[0] ?? 0, item.drift?.[1] ?? 0) * factor}px, ${lerp(travel[0], travel[1]) * factor}px, 0) rotate(${lerp(item.rotate?.[0] ?? 0, item.rotate?.[1] ?? 0)}deg)`,
      opacity: maxO,
    } as CSSProperties;
  };

  return (
    <span
      className={`bt bt--${item.layer ?? "back"}${item.mobile?.hide ? " bt--nom" : ""}${item.hideTablet ? " bt--notab" : ""}${item.flip ? " bt--flip" : ""}`}
      style={vars as CSSProperties}
    >
      {still ? (
        <span className="bt__move" style={rest(0.5)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/botanica/${item.name}.webp`} width={meta.w} height={meta.h} alt="" loading="eager" decoding="async" draggable={false} />
        </span>
      ) : (
        <motion.span className="bt__move" style={{ x, y, rotate, scale, opacity, clipPath: item.reveal ? clipPath : undefined }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/botanica/${item.name}.webp`} width={meta.w} height={meta.h} alt="" loading="eager" decoding="async" draggable={false} />
        </motion.span>
      )}
    </span>
  );
}

function useCompact(): boolean {
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 47.99rem)");
    const on = () => setCompact(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return compact;
}

function useSceneProgress(target: RefObject<HTMLElement | null>) {
  const { scrollYProgress } = useScroll({ target, offset: ["start end", "end start"] });
  // un ressort molt suau perquè el moviment no sigui mecànic ni s'encalli amb l'scroll per salts
  return useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.35, restDelta: 0.0005 });
}

interface SceneProps {
  items: BotanicalItem[];
  className?: string;
}

/** Capa decorativa dins d'una secció. Es retalla als límits de la secció. */
export function ScrollParallaxScene({ items, className = "" }: SceneProps) {
  const ref = useRef<HTMLDivElement>(null);
  const progress = useSceneProgress(ref);
  const still = useReducedMotionSafe();
  const compact = useCompact();
  return (
    <div ref={ref} className={`bscene ${className}`.trim()} aria-hidden="true">
      {items.map((it, i) => (
        <Item key={`${it.name}-${i}`} item={it} progress={progress} seam={false} still={still} compact={compact} />
      ))}
    </div>
  );
}

interface SeamProps extends SceneProps {
  /** "front": per sobre de les dues seccions. "back": surt per darrere de la secció següent. */
  layer?: "front" | "back";
}

/** Costura entre dues seccions: els elements travessen la línia de separació. */
export function ScrollParallaxSeam({ items, className = "", layer = "front" }: SeamProps) {
  const ref = useRef<HTMLDivElement>(null);
  const progress = useSceneProgress(ref);
  const still = useReducedMotionSafe();
  const compact = useCompact();
  return (
    <div ref={ref} className={`bseam bseam--${layer} ${className}`.trim()} aria-hidden="true">
      <div className="bseam__box">
        {items.map((it, i) => (
          <Item key={`${it.name}-${i}`} item={{ ...it, layer: it.layer ?? layer }} progress={progress} seam still={still} compact={compact} />
        ))}
      </div>
    </div>
  );
}
