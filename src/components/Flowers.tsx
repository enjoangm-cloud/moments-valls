"use client";

import { useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import Stack from "@/components/react-bits/Stack";
import { Photo } from "@/components/Photo";
import { DrawIn } from "@/components/DrawIn";
import { ScrollText } from "@/components/ScrollText";
import { Reveal } from "@/components/Reveal";
import { Clavell } from "@/components/art/Art";
import { ArrowButton } from "@/components/Buttons";
import { business, telHref } from "@/data/business";
import type { PhotoSlug } from "@/data/photos";
import { getDictionary } from "@/content/ca";
import type { CSSProperties } from "react";

const PILE: PhotoSlug[] = ["roses", "taulell-narcisos", "plantes-entrada"];

export function Flowers() {
  const t = getDictionary();
  const reduce = useReducedMotion();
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
      <div className="container flowers__grid">
        <h2 className="flowers__title">
          {t.flowers.title.map((line, i) => (
            <span key={line} className={i === 2 ? "flowers__line flowers__line--flors" : "flowers__line"}>
              <ScrollText text={line} />{" "}
            </span>
          ))}
        </h2>
        <DrawIn className="flowers__clavell">
          <Clavell aria-hidden="true" style={{ "--petal": "var(--c-clavell)" } as CSSProperties} />
        </DrawIn>

        <Reveal as="p" className="lead-text flowers__lead" delay={150}>
          {t.flowers.body}
        </Reveal>

        <div className="flowers__pile" ref={holder}>
          <div className="flowers__stack" role="group" aria-label={t.flowers.stackLabel}>
            {reduce ? (
              <div className="flowers__single">
                <Photo slug={PILE[single]} sizes="(min-width: 1024px) 310px, 80vw" />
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
                  <Photo key={slug} slug={slug} sizes="(min-width: 1024px) 340px, 86vw" />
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

        <Reveal className="flowers__rest" delay={120}>
          <ul className="flowers__list">
            {t.flowers.items.map((it) => (
              <li key={it}>{it}</li>
            ))}
          </ul>
          <div className="flowers__actions">
            <ArrowButton href={telHref} variant="clavell">
              {t.flowers.cta}
            </ArrowButton>
            <a className="link-tija" href={business.maps.directionsUrl} target="_blank" rel="noopener noreferrer">
              {t.flowers.directions}
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
