"use client";

import { useState, type KeyboardEvent } from "react";
import { motion, useReducedMotion, type PanInfo } from "motion/react";
import { aparador } from "@/data/aparador";
import { Photo } from "@/components/Photo";
import { getDictionary } from "@/content/ca";

const N = aparador.length;

/** Distància circular a la diapositiva activa, en el rang [-N/2, N/2]. */
function offsetOf(i: number, active: number) {
  let d = (((i - active) % N) + N) % N;
  if (d > N / 2) d -= N;
  return d;
}

/**
 * Aparador floral: carrusel amb profunditat (perspectiva, escala i rotació) fet amb Motion.
 * Arrossegament/gest, fletxes del teclat i botons. Sense JS es veu la primera foto i les veïnes.
 */
export function Aparador() {
  const t = getDictionary().aparador;
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const go = (step: number) => setActive((a) => (a + step + N) % N);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    }
  };
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -50 || info.velocity.x < -450) go(1);
    else if (info.offset.x > 50 || info.velocity.x > 450) go(-1);
  };

  return (
    <section id="aparador" className="field field--clavell aparador" aria-labelledby="aparador-title">
      <div className="container aparador__head">
        <h2 id="aparador-title" className="aparador__title">
          {t.title}
        </h2>
        <p className="aparador__lead">{t.lead}</p>
      </div>

      <div className="aparador__viewport" role="group" aria-roledescription="carrusel" aria-label={t.label} tabIndex={0} onKeyDown={onKey}>
        <motion.div className="aparador__stage" drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.12} onDragEnd={onDragEnd}>
          {aparador.map((item, i) => {
            const o = offsetOf(i, active);
            const abs = Math.abs(o);
            const on = o === 0;
            return (
              <motion.button
                key={item.id}
                type="button"
                className="acard"
                data-active={on}
                aria-label={`${item.title}, ${i + 1} de ${N}`}
                aria-current={on}
                tabIndex={on ? -1 : 0}
                onClick={() => !on && setActive(i)}
                initial={false}
                animate={{
                  x: `${o * 64}%`,
                  scale: 1 - abs * 0.15,
                  rotateY: -o * 16,
                  opacity: abs > 1.5 ? 0 : 1 - abs * 0.3,
                  zIndex: 10 - Math.round(abs * 2),
                }}
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 32, mass: 0.9 }}
                style={{ transformPerspective: 1200 }}
              >
                <span className="acard__photo">
                  <Photo slug={item.slug} sizes="(min-width: 1024px) 440px, 72vw" position={item.position} alt="" />
                </span>
                <span className="acard__name">{item.title}</span>
              </motion.button>
            );
          })}
        </motion.div>
      </div>

      <div className="container aparador__controls">
        <button type="button" className="link-tija link-tija--lime" onClick={() => go(-1)}>
          {t.prev}
        </button>
        <p className="aparador__count num" aria-live="polite">
          {t.counter(active + 1, N)}
        </p>
        <button type="button" className="link-tija link-tija--lime" onClick={() => go(1)}>
          {t.next}
        </button>
      </div>
      <p className="container aparador__note">{t.note}</p>
    </section>
  );
}
