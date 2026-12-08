"use client";

import { ScrollParallaxScene } from "@/components/Botanica";
import { catalegScene } from "@/components/botanica-config";
import { useState, type KeyboardEvent } from "react";
import { motion, useReducedMotion, type PanInfo } from "motion/react";
import { catalog, type CatalogProduct } from "@/data/cataleg";
import { business, telHref } from "@/data/business";
import { orderHref } from "@/lib/orders";
import { getDictionary } from "@/content/ca";

const N = catalog.length;
const euro = new Intl.NumberFormat("ca-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 2 });

/** Distància circular a la diapositiva activa, en el rang [-N/2, N/2]. */
function offsetOf(i: number, active: number) {
  let d = (((i - active) % N) + N) % N;
  if (d > N / 2) d -= N;
  return d;
}

function Detail({ product, hidden }: { product: CatalogProduct; hidden: boolean }) {
  const t = getDictionary().cataleg;
  const order = orderHref(product.name);
  const hasPrice = product.priceCents !== null;
  return (
    <article className="cpanel" hidden={hidden} aria-labelledby={`cat-${product.id}`}>
      <div className="cpanel__text">
        <h3 id={`cat-${product.id}`} className="cpanel__name">
          {product.name}
        </h3>
        <p className="cpanel__desc">{product.description}</p>
      </div>
      <div className="cpanel__buy">
        <p className="cpanel__price">
          {hasPrice ? (
            <>
              <span className="cpanel__from">{t.priceFrom}</span> <span className="num">{euro.format(product.priceCents! / 100)}</span>
            </>
          ) : (
            t.noPrice
          )}
        </p>
        {product.availability ? <p className="cpanel__avail">{t.availability[product.availability]}</p> : null}
        <a
          className="btn btn--retol-inv"
          href={order.href}
          {...(order.channel === "whatsapp" ? { target: "_blank", rel: "noopener noreferrer", "aria-label": t.orderAria(product.name) } : {})}
        >
          <span>{order.channel === "whatsapp" ? t.order : t.orderCall}</span>
        </a>
        {order.channel === "whatsapp" ? (
          <p className="cpanel__hint">
            {t.orderHint} {t.orCall} <a href={telHref}>{business.phone.display}</a>.
          </p>
        ) : null}
      </div>
    </article>
  );
}

/**
 * Catàleg floral interactiu: carrusel amb profunditat (perspectiva, escala i rotació) fet amb Motion.
 * Cada targeta és un producte; sota el carrusel hi ha la fitxa del producte actiu amb el botó d'encàrrec.
 * Arrossegament/gest, fletxes del teclat, botons i accés directe per nom. Sense preus ni stock inventats.
 */
export function Cataleg() {
  const t = getDictionary().cataleg;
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
    <section id="cataleg" className="field field--bosc cataleg" aria-labelledby="cataleg-title">
      <ScrollParallaxScene items={catalegScene} />
      <div className="container cataleg__head">
        <h2 id="cataleg-title" className="cataleg__title">
          {t.title}
        </h2>
        <p className="cataleg__lead">{t.lead}</p>
      </div>

      <div className="cataleg__viewport" role="group" aria-roledescription="carrusel" aria-label={t.label} tabIndex={0} onKeyDown={onKey}>
        <motion.div className="cataleg__stage" drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.12} onDragEnd={onDragEnd}>
          {catalog.map((item, i) => {
            const o = offsetOf(i, active);
            const abs = Math.abs(o);
            const on = o === 0;
            return (
              <motion.button
                key={item.id}
                type="button"
                className="acard"
                data-active={on}
                aria-label={`${item.name}, ${i + 1} de ${N}`}
                aria-current={on}
                tabIndex={abs <= 1.5 && !on ? 0 : -1}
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
                  {/* eslint-disable-next-line @next/next/no-img-element -- WebP ja optimitzat i amb srcset (scripts/process-improva.py) */}
                  <img
                    src={item.image.src}
                    srcSet={item.image.srcSet}
                    sizes="(min-width: 1024px) 440px, 72vw"
                    width={item.image.width}
                    height={item.image.height}
                    alt={item.image.alt}
                    loading={i === 0 ? "eager" : "lazy"}
                    decoding="async"
                    draggable={false}
                  />
                  {item.image.sample ? <span className="acard__sample">{t.sample}</span> : null}
                </span>
                <span className="acard__name">{item.name}</span>
              </motion.button>
            );
          })}
        </motion.div>
      </div>

      <div className="container cataleg__controls">
        <button type="button" className="link-tija link-tija--lime" onClick={() => go(-1)}>
          {t.prev}
        </button>
        <p className="cataleg__count num">{t.counter(active + 1, N)}</p>
        <button type="button" className="link-tija link-tija--lime" onClick={() => go(1)}>
          {t.next}
        </button>
      </div>

      <div className="container cataleg__detail" aria-live="polite">
        {catalog.map((p, i) => (
          <Detail key={p.id} product={p} hidden={i !== active} />
        ))}
      </div>

      <nav className="container cataleg__jump" aria-label={t.jumpLabel}>
        <ul>
          {catalog.map((p, i) => (
            <li key={p.id}>
              <button type="button" className="cchip" aria-pressed={i === active} onClick={() => setActive(i)}>
                {p.name}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <p className="container cataleg__note">{t.note}</p>
    </section>
  );
}
