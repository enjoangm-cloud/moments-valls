"use client";

import { ScrollFloatLines } from "@/components/ScrollFloat";
import { ScrollParallaxScene } from "@/components/Botanica";
import { flowersScene } from "@/components/botanica-config";
import { useRef, useState } from "react";
import Link from "next/link";
import { useReducedMotionSafe } from "@/lib/use-reduced-motion";
import Stack from "@/components/react-bits/Stack";
import { Photo } from "@/components/Photo";
import { DrawIn } from "@/components/DrawIn";
import { Clavell } from "@/components/art/Art";
import { ArrowButton } from "@/components/Buttons";
import { business, telHref } from "@/data/business";
import type { PhotoSlug } from "@/data/photos";
import { getDictionary } from "@/content/ca";
import type { CSSProperties } from "react";

const PILE: PhotoSlug[] = ["roses", "taulell-narcisos", "plantes-entrada"];

export function Flowers() {
  const t = getDictionary();
  const reduce = useReducedMotionSafe();
  const [top, setTop] = useState(0);
  const [single, setSingle] = useState(0);
  const holder = useRef<HTMLDivElement>(null);

  const next = () => {
    if (reduce) {
      setSingle((s) => (s + 1) % PILE.length);
      return;
    }
    holder.current?.querySelector<HTMLElement>(".stack")?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
  };
  const shown = reduce ? single : top;

  return (
    <section id="floristeria" className="field field--paper flowers">
      <ScrollParallaxScene items={flowersScene} />
      <div className="container flowers__grid">
        <h2 className="flowers__title">
          <ScrollFloatLines lines={t.flowers.title} lineClassName="flowers__line" />
        </h2>
        <DrawIn className="flowers__clavell">
          <Clavell aria-hidden="true" style={{ "--petal": "var(--c-clavell)" } as CSSProperties} />
        </DrawIn>

        <p className="lead-text flowers__lead">{t.flowers.body}</p>

        <div className="flowers__pile" ref={holder}>
          <div className="flowers__stack" role="group" aria-label={t.flowers.stackLabel}>
            {reduce ? (
              <div className="flowers__single">
                <Photo slug={PILE[single]} sizes="(min-width: 1024px) 500px, 94vw" />
              </div>
            ) : (
              <Stack
                layout="pile"
                visible={3}
                spread={0.5}
                depth={0.4}
                radius={0}
                shadow={false}
                tilt={14}
                threshold={120}
                onChange={setTop}
                cards={PILE.map((slug) => (
                  <Photo key={slug} slug={slug} sizes="(min-width: 1024px) 520px, 94vw" />
                ))}
              />
            )}
          </div>
          <div className="flowers__controls">
            <button type="button" className="link-tija" onClick={next}>
              {t.flowers.next}
            </button>
            <p className="flowers__count num" aria-live="polite">
              {t.flowers.counter(shown + 1, PILE.length)}
            </p>
          </div>
        </div>

        <div className="flowers__rest">
          <ul className="flowers__list">
            {t.flowers.items.map((it) => (
              <li key={it}>{it}</li>
            ))}
          </ul>
          <div className="flowers__actions">
            <ArrowButton href={telHref} variant="clavell">
              {t.flowers.cta}
            </ArrowButton>
            <Link className="link-tija" href="/floristeria">
              {t.flowers.more}
            </Link>
            <a className="link-tija" href={business.maps.directionsUrl} target="_blank" rel="noopener noreferrer">
              {t.flowers.directions}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
