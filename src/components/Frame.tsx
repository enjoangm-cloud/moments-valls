"use client";

import { useEffect, useRef } from "react";
import { Photo } from "@/components/Photo";
import type { PhotoSlug } from "@/data/photos";

interface FrameProps {
  slug: PhotoSlug;
  sizes: string;
  /** Màscara de marca: "tassa" per al menjar, "test" per a les flors. */
  mask?: "tassa" | "test";
  /** Proporció del retall (p. ex. "3 / 4"). */
  ratio: string;
  className?: string;
  priority?: boolean;
  /** Revelat amb màscara en entrar al viewport (només si no hi ha reduced-motion). */
  reveal?: boolean;
  zoom?: boolean;
  alt?: string;
  caption?: string;
  /** Punt d'enquadrament propi (substitueix el de photos.ts). */
  position?: string;
}

/**
 * Foto amb retall i, opcionalment, màscara de marca. El revelat s'aplica només un cop hidratat
 * i només al que encara és fora de pantalla: sense JS o amb reduced-motion tot és visible.
 */
export function Frame({ slug, sizes, mask, ratio, className = "", priority, reveal, zoom, alt, caption, position }: FrameProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!reveal || !el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    el.dataset.maskReveal = "pending";
    const target = el.parentElement ?? el; // el té clip-path propi: s'observa el seu pare
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.dataset.maskReveal = "in";
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(target);
    return () => io.disconnect();
  }, [reveal]);

  const photo = <Photo slug={slug} sizes={sizes} priority={priority} alt={alt} position={position} />;
  return (
    <figure className={`frame ${zoom ? "frame--zoom" : ""} ${className}`.trim()}>
      <div ref={ref} className="frame__media">
        {mask === "test" ? (
          <div className="mask-test" style={{ aspectRatio: ratio }}>
            <div className="mask-test__in">{photo}</div>
          </div>
        ) : (
          <div className={mask === "tassa" ? "mask-tassa" : "mask-none"} style={{ aspectRatio: ratio }}>
            {photo}
          </div>
        )}
      </div>
      {caption ? <figcaption className="frame__caption">{caption}</figcaption> : null}
    </figure>
  );
}
