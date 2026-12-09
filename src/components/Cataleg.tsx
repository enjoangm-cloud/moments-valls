"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform, type AnimationPlaybackControls, type MotionValue } from "motion/react";
import { ArrowLeft, ArrowRight, ChevronDown, MessageCircle, MoveHorizontal, Phone } from "lucide-react";
import { getCatalog } from "@/data/cataleg.i18n";
import type { CatalogProduct } from "@/data/cataleg";
import { orderHref } from "@/lib/orders";
import { visiblePrice } from "@/lib/prices";
import { Photo } from "@/components/Photo";
import { useDict, useLocale } from "@/components/LocaleProvider";

const N = getCatalog("ca").length;
const EASE = [0.23, 1, 0.32, 1] as const;
const INDEXABLE = process.env.NEXT_PUBLIC_INDEXABLE === "true";

/**
 * Geometria de l'arc: un valor per a |offset| = 0, 1, 2, 3, 4 (interpolat entre enters, de manera que un ram que
 * s'arrossega passa de forma contínua d'un lloc a l'altre). La profunditat es fa amb escala, posició i una
 * opacitat moderada: res de desenfocaments. El central és escala 1; els veïns, ~0,6; els següents, ~0,36; la resta, amagats.
 */
const SCALE = [1, 0.46, 0.3, 0.3, 0.3] as const;
const SCALE_NARROW = [1, 0.52, 0.4, 0.3, 0.3] as const;
const TILT = [0, 4, 8, 11, 14] as const;
const DROP = [0, 0.015, 0.04, 0.07, 0.1] as const; // baixada, en fracció de la mida S
const SPREAD_WIDE = [0, 0.98, 1.56, 1.9, 2.2] as const; // separació horitzontal, en fracció de S
const SPREAD_NARROW = [0, 0.64, 1.2, 1.5, 1.5] as const;
const FADE_WIDE = [1, 0.55, 0.2, 0, 0] as const;
const FADE_NARROW = [1, 0.72, 0, 0, 0] as const;
const MOBILE_MAX = 640;

function interp(table: readonly number[], a: number) {
  const c = Math.min(Math.max(a, 0), table.length - 1);
  const i = Math.floor(c);
  return i >= table.length - 1 ? table[table.length - 1] : table[i] + (table[i + 1] - table[i]) * (c - i);
}
/** Distància circular a la posició `v`, en [-N/2, N/2). */
function wrap(d: number) {
  return ((((d + N / 2) % N) + N) % N) - N / 2;
}
const mod = (i: number) => ((i % N) + N) % N;

/**
 * Enquadrament normalitzat: cada retall ocupa una àrea visual comparable dins la caixa S x S, sense estirar-lo
 * (només es redimensiona proporcionalment). Un ram ample queda més baix que un d'alt, però no minúscul.
 */
function frame(w: number, h: number) {
  const ar = w / h;
  const fw = Math.sqrt(ar);
  const fh = 1 / Math.sqrt(ar);
  const k = Math.min(1, 1.3 / fw, 1 / fh);
  return { w: fw * k, h: fh * k };
}

function Slide({
  item,
  index,
  pos,
  size,
  narrow,
  current,
  onPick,
}: {
  item: CatalogProduct;
  index: number;
  pos: MotionValue<number>;
  size: MotionValue<number>;
  narrow: MotionValue<number>;
  current: boolean;
  onPick: () => void;
}) {
  const t = useDict().cataleg;
  const transform = useTransform([pos, size, narrow], ([v, s, nw]: number[]) => {
    const d = wrap(index - v);
    const a = Math.abs(d);
    const sg = Math.sign(d);
    const x = sg * interp(nw > 0.5 ? SPREAD_NARROW : SPREAD_WIDE, a) * s;
    return `translate3d(${x.toFixed(1)}px, ${(interp(DROP, a) * s).toFixed(1)}px, 0) rotate(${(sg * interp(TILT, a)).toFixed(2)}deg) scale(${interp(nw > 0.5 ? SCALE_NARROW : SCALE, a).toFixed(4)})`;
  });
  const opacity = useTransform([pos, narrow], ([v, nw]: number[]) => interp(nw > 0.5 ? FADE_NARROW : FADE_WIDE, Math.abs(wrap(index - v))));
  const zIndex = useTransform(pos, (v) => 100 - Math.round(Math.abs(wrap(index - v)) * 10));
  const f = frame(item.image.width, item.image.height);
  return (
    <motion.button
      type="button"
      className="cs__slide"
      style={{ transform, opacity, zIndex }}
      aria-label={t.pick(item.name, index + 1, N)}
      aria-current={current ? "true" : undefined}
      tabIndex={-1}
      onClick={onPick}
    >
      <span className="cs__obj" style={{ width: `${(f.w * 100).toFixed(1)}%`, height: `${(f.h * 100).toFixed(1)}%` }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- WebP transparent ja optimitzat (scripts/process-cataleg.py) */}
        <img
          src={item.image.src}
          width={item.image.width}
          height={item.image.height}
          alt={item.image.alt}
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      </span>
    </motion.button>
  );
}

function FloatItem({ el, index, reduce }: { el: CatalogProduct["floatingElements"][number]; index: number; reduce: boolean }) {
  const style = {
    "--fx": el.position.x,
    "--fy": el.position.y,
    "--fs": el.scale,
    "--amp": `${el.motionAmplitude}px`,
    "--dur": `${7 + ((index * 1.7) % 5)}s`,
    "--delay": `${-index * 1.3}s`,
  } as CSSProperties;
  return (
    <motion.span
      className="cs__float"
      style={style}
      initial={reduce ? false : { opacity: 0, scale: 0.85, y: 18 }}
      animate={{ opacity: el.opacity, scale: 1, y: 0 }}
      exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.92, y: -12, transition: { duration: 0.26, ease: EASE } }}
      transition={reduce ? { duration: 0 } : { duration: 0.55, delay: 0.16 + index * 0.06, ease: EASE }}
    >
      <span className="cs__drift">
        {/* eslint-disable-next-line @next/next/no-img-element -- element decoratiu, WebP transparent */}
        <img
          src={el.asset.src}
          width={el.asset.width}
          height={el.asset.height}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          style={{ transform: `rotate(${el.rotation}deg) scaleX(${el.flip ? -1 : 1})` }}
        />
      </span>
    </motion.span>
  );
}

/** Nom que entra lletra a lletra. El text accessible és a la fitxa (h3); aquí només és decoratiu. */
function Letters({ text }: { text: string }) {
  const words = text.split(" ");
  const starts = words.map((_, wi) => words.slice(0, wi).reduce((n, w) => n + w.length, 0));
  return (
    <>
      {words.map((word, wi) => {
        const start = starts[wi];
        return (
          <span key={wi}>
            <span className="cs__w">
              {[...word].map((ch, ci) => (
                <span key={ci} className="cs__l" style={{ "--i": start + ci } as CSSProperties}>
                  {ch}
                </span>
              ))}
            </span>{" "}
          </span>
        );
      })}
    </>
  );
}

/**
 * Fitxa comercial del ram actiu. Per defecte només hi ha el preu, l'encàrrec i l'accés discret als detalls
 * (divulgació progressiva): la descripció, la composició i la disponibilitat són a l'HTML però només es veuen en obrir-los.
 */
function Panel({ product, on }: { product: CatalogProduct; on: boolean }) {
  const locale = useLocale();
  const t = useDict().cataleg;
  const order = orderHref(product, locale);
  const cta = t.order[product.category];
  const price = visiblePrice(product.price, INDEXABLE, locale);
  const [open, setOpen] = useState(false);
  const [wasOn, setWasOn] = useState(on);
  // En canviar de ram els detalls es tanquen (derivat durant el render, sense efectes).
  if (wasOn !== on) {
    setWasOn(on);
    if (!on) setOpen(false);
  }
  const bodyId = `cs-det-${product.id}`;
  const triggerId = `cs-detb-${product.id}`;
  return (
    <article
      className="cs__panel"
      inert={!on}
      data-on={on}
      aria-labelledby={`cs-${product.id}`}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          setOpen(false);
          document.getElementById(triggerId)?.focus();
        }
      }}
    >
      <h3 id={`cs-${product.id}`} className="visually-hidden">
        {product.name}
      </h3>
      <div className="cs__buy">
        {price ? (
          <p className="cs__price">
            {price.from ? <span className="cs__from">{t.priceFrom}</span> : null} <span className="num cs__amount">{price.amount}</span>
            {price.isDemo ? <span className="cs__demo-note">{t.priceDemoNote}</span> : null}
          </p>
        ) : (
          <p className="cs__price cs__price--none">{t.noPrice}</p>
        )}
        <a
          className="btn cs__cta"
          href={order.href}
          {...(order.channel === "whatsapp" ? { target: "_blank", rel: "noopener noreferrer", "aria-label": t.orderAria(cta, product.name) } : {})}
        >
          {order.channel === "whatsapp" ? <MessageCircle className="cs__cta-icon" size={22} strokeWidth={2} aria-hidden="true" /> : <Phone className="cs__cta-icon" size={22} strokeWidth={2} aria-hidden="true" />}
          <span>{order.channel === "whatsapp" ? cta : t.orderCall}</span>
          <ArrowRight className="cs__cta-arrow" size={20} strokeWidth={2} aria-hidden="true" />
        </a>
        <button
          type="button"
          id={triggerId}
          className="cs__dtrigger"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => setOpen((o) => !o)}
        >
          <span>{t.detailsLabel[product.category]}</span>
          <ChevronDown className="cs__dchev" size={18} strokeWidth={2} aria-hidden="true" />
        </button>
        <div id={bodyId} role="region" aria-labelledby={triggerId} className="cs__dbody" data-open={open} inert={!open}>
          <div className="cs__dbody-in">
            <div className="cs__dbody-pad">
              <p className="cs__desc">{product.description}</p>
              {product.floralComposition.length > 0 ? (
                <p className="cs__comp">
                  <span className="cs__comp-label">{product.isDemo ? t.compositionDemo : t.composition}</span>
                  <span>{product.floralComposition.join(" · ")}</span>
                </p>
              ) : null}
              {product.availability ? <p className="cs__avail">{t.availability[product.availability]}</p> : null}
              {product.referencePhoto ? (
                <figure className="cs__ref">
                  <Photo slug={product.referencePhoto} sizes="96px" alt="" />
                  <figcaption>{t.referencePhoto}</figcaption>
                </figure>
              ) : null}
              {product.isDemo ? <p className="cs__terms">{t.noteConditions}</p> : null}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

/**
 * Catàleg floral immersiu. L'escenari és un arc de rams amb el central com a protagonista absolut (escala 1) i els
 * veïns molt subordinats; s'arrossega en temps real amb inèrcia i ajust al ram més proper. El fons canvia de color
 * amb un revelat circular que surt del ram central i els elements flotants (3–5) són els del ram actiu.
 * Tot el contingut és HTML real (noms, descripcions, enllaços); res depèn d'un canvas.
 * Dades: `src/data/cataleg.ts`. Aquest component no sap res de cap ram concret.
 */
export function Cataleg() {
  const locale = useLocale();
  const t = useDict().cataleg;
  const catalog = getCatalog(locale);
  const reduce = !!useReducedMotion();

  const pos = useMotionValue(0);
  const size = useMotionValue(430);
  const narrow = useMotionValue(0);
  const [active, setActive] = useState(0);
  const [mobile, setMobile] = useState(false);
  const [inView, setInView] = useState(true);
  const [touched, setTouched] = useState(false);
  const [grabbing, setGrabbing] = useState(false);
  const [view, setView] = useState<{ cur: number; prev: number | null }>({ cur: 0, prev: null });

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const baseRef = useRef<HTMLDivElement>(null);
  const thumbsRef = useRef<HTMLUListElement>(null);
  const layers = useRef<HTMLDivElement[]>([]);
  const ctrl = useRef<AnimationPlaybackControls | null>(null);
  const target = useRef(0);
  const drag = useRef<{ id: number; x0: number; p0: number; on: boolean; samples: { t: number; x: number }[] } | null>(null);
  const blockClick = useRef(false);
  const firstReveal = useRef(true);
  const nudged = useRef(false);
  const touchedRef = useRef(false);

  const product = catalog[active];

  // L'índex actiu és el ram més proper al centre, també mentre s'arrossega.
  useMotionValueEvent(pos, "change", (v) => {
    const i = mod(Math.round(v));
    setActive((a) => (a === i ? a : i));
  });

  // Nom: el que surt i el que entra (derivat durant el render, sense efectes).
  if (view.cur !== active) setView({ cur: active, prev: view.cur });
  useEffect(() => {
    if (view.prev === null) return;
    const id = window.setTimeout(() => setView((v) => (v.prev === null ? v : { cur: v.cur, prev: null })), 520);
    return () => window.clearTimeout(id);
  }, [view]);

  // Mida de l'escenari -> mida S del ram central (en funció de l'amplada i de l'alçada de la pantalla).
  useEffect(() => {
    const el = stageRef.current;
    const sec = sectionRef.current;
    if (!el || !sec) return;
    const measure = () => {
      const width = el.getBoundingClientRect().width;
      const vh = window.innerHeight;
      const side = window.innerWidth >= 1024; // escriptori: ram centrat gran, fitxa a sota
      const small = width < MOBILE_MAX;
      let s: number;
      let nar = true; // veïns que només assomen (mòbil, tauleta i escriptori amb fitxa lateral)
      if (side) {
        // escriptori: ram centrat i gran; la fitxa (nom, preu, encàrrec) va just a sota i s'ha de veure sencera
        const top = el.getBoundingClientRect().top - sec.getBoundingClientRect().top;
        // alçada de la fitxa que ha de quedar a la vista (nom + preu + botó); la descripció i els detalls poden quedar una mica més avall
        const unit = 148;
        s = Math.max(Math.min(width * 0.46, (vh - 72 - top - unit - 28) / 1.15, 600), 300);
        nar = false;
      }
      else if (small) s = Math.min(width * 0.78, (vh - 430) / 1.12, 480);
      else if (width < 900) s = Math.min(width * 0.74, (vh - 470) / 1.12, 560);
      else {
        s = Math.min(width * 0.42, (vh - 395) / 1.1, 560);
        nar = false;
      }
      s = Math.max(s, 200);
      size.set(s);
      narrow.set(nar ? 1 : 0);
      sec.style.setProperty("--S", `${s.toFixed(1)}px`);
      el.dataset.ready = "true";
      setMobile(small);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [size, narrow]);

  // Pausa els moviments quan la secció no es veu.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "80px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Precarrega els elements flotants dels veïns.
  useEffect(() => {
    const id = window.setTimeout(() => {
      for (const d of [1, -1]) catalog[mod(active + d)].floatingElements.forEach((f) => Object.assign(new Image(), { src: f.asset.src }));
    }, 500);
    return () => window.clearTimeout(id);
  }, [active, catalog]);

  // Color de fons: revelat circular des del ram central. Cada canvi té la seva capa, de manera que un canvi ràpid
  // no talla el revelat anterior: s'apilen i, en acabar, el color queda fix a la base.
  useEffect(() => {
    const base = baseRef.current;
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!base || !section || !stage) return;
    const color = catalog[active].themeColor;
    if (firstReveal.current) {
      firstReveal.current = false;
      base.style.background = color;
      return;
    }
    if (reduce) {
      base.style.background = color;
      layers.current.splice(0).forEach((l) => l.remove());
      return;
    }
    const sr = section.getBoundingClientRect();
    const tr = stage.getBoundingClientRect();
    const cx = tr.left - sr.left + tr.width / 2;
    const cy = tr.top - sr.top + tr.height * 0.55;
    const r = Math.hypot(Math.max(cx, sr.width - cx), Math.max(cy, sr.height - cy));
    const rev = document.createElement("div");
    rev.className = "cs__bg cs__bg--reveal";
    rev.setAttribute("aria-hidden", "true");
    rev.style.background = color;
    section.appendChild(rev);
    layers.current.push(rev);
    const a = rev.animate(
      [{ clipPath: `circle(0px at ${cx}px ${cy}px)` }, { clipPath: `circle(${r}px at ${cx}px ${cy}px)` }],
      { duration: 620, easing: "cubic-bezier(0.77, 0, 0.18, 1)", fill: "forwards" },
    );
    a.onfinish = () => {
      base.style.background = color;
      const i = layers.current.indexOf(rev);
      if (i >= 0) layers.current.splice(0, i + 1).forEach((l) => l.remove());
    };
  }, [active, reduce, catalog]);
  useEffect(() => {
    const list = layers.current;
    return () => list.splice(0).forEach((l) => l.remove());
  }, []);

  // Les miniatures es desplacen perquè l'activa sempre sigui visible (mòbil).
  useEffect(() => {
    const list = thumbsRef.current;
    const btn = list?.children[active]?.firstElementChild as HTMLElement | undefined;
    if (!list || !btn || list.scrollWidth <= list.clientWidth + 1) return;
    list.scrollTo({ left: btn.offsetLeft - (list.clientWidth - btn.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
  }, [active, reduce]);

  const goTo = (to: number) => {
    ctrl.current?.stop();
    target.current = to;
    ctrl.current = animate(pos, to, reduce ? { duration: 0 } : { duration: 0.5, ease: EASE });
  };
  const touch = () => {
    touchedRef.current = true;
    setTouched(true);
  };
  const step = (dir: number) => {
    touch();
    goTo(target.current + dir);
  };
  const pick = (i: number) => {
    touch();
    const delta = wrap(i - target.current);
    goTo(target.current + Math.round(delta));
  };

  // Microanimació inicial (una sola vegada, sense autoplay): els veïns es mouen una mica i tornen, per suggerir que es poden arrossegar.
  useEffect(() => {
    if (!inView || nudged.current || reduce || touchedRef.current) return;
    const id = window.setTimeout(() => {
      if (touchedRef.current || nudged.current) return;
      nudged.current = true;
      ctrl.current = animate(pos, [0, 0.2, -0.08, 0], { duration: 1.5, ease: "easeInOut", times: [0, 0.38, 0.72, 1] });
    }, 1400);
    return () => window.clearTimeout(id);
  }, [inView, reduce, pos]);

  const stepPx = () => (narrow.get() > 0.5 ? SPREAD_NARROW[1] : SPREAD_WIDE[1]) * size.get();

  const onDown = (e: ReactPointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (drag.current) return;
    ctrl.current?.stop();
    target.current = Math.round(pos.get());
    drag.current = { id: e.pointerId, x0: e.clientX, p0: pos.get(), on: false, samples: [{ t: e.timeStamp, x: e.clientX }] };
  };
  const onMove = (e: ReactPointerEvent) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x0;
    if (!d.on) {
      if (Math.abs(dx) < 6) return;
      d.on = true;
      stageRef.current?.setPointerCapture(e.pointerId);
      setGrabbing(true);
      touch();
    }
    pos.set(d.p0 - dx / stepPx());
    d.samples.push({ t: e.timeStamp, x: e.clientX });
    while (d.samples.length > 2 && e.timeStamp - d.samples[0].t > 110) d.samples.shift();
  };
  const onUp = (e: ReactPointerEvent) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    drag.current = null;
    if (!d.on) return;
    setGrabbing(false);
    blockClick.current = true;
    window.setTimeout(() => (blockClick.current = false), 60);
    const first = d.samples[0];
    const last = d.samples[d.samples.length - 1];
    const dt = Math.max(last.t - first.t, 1);
    const stale = e.timeStamp - last.t > 80; // mà quieta abans de deixar anar: sense inèrcia
    const vx = e.type === "pointercancel" || stale ? 0 : (last.x - first.x) / dt; // px/ms
    const projected = pos.get() - ((vx * 1000) / stepPx()) * 0.16;
    const from = Math.round(d.p0);
    goTo(Math.max(from - 3, Math.min(from + 3, Math.round(projected))));
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    } else if (e.key === "Home") {
      e.preventDefault();
      pick(0);
    } else if (e.key === "End") {
      e.preventDefault();
      pick(N - 1);
    }
  };

  const floats = product.floatingElements.filter((f) => !mobile || f.mobileVisibility === "show");
  const num = (i: number) => String(i).padStart(2, "0");

  return (
    <section
      id="cataleg"
      ref={sectionRef}
      className="cs"
      aria-labelledby="cataleg-title"
      data-inview={inView}
      style={{ "--cs-fg": product.foregroundColor, "--cs-bg": product.themeColor, "--fw": frame(product.image.width, product.image.height).w.toFixed(3) } as CSSProperties}
    >
      <div className="cs__bg" ref={baseRef} aria-hidden="true" style={{ background: catalog[0].themeColor }} />

      <div className="cs__inner">
        <header className="container cs__head">
          <h2 id="cataleg-title" className="cs__heading">
            {t.title}
          </h2>
          <p className="cs__tag">{t.tag}</p>
        </header>

        <div className="container cs__layout">
          <div className="cs__viewport" role="group" aria-roledescription="carrusel" aria-label={t.label} tabIndex={0} onKeyDown={onKey}>
            <div
              className="cs__stage"
              ref={stageRef}
              data-grab={grabbing}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onClickCapture={(e) => {
                if (blockClick.current) {
                  e.preventDefault();
                  e.stopPropagation();
                }
              }}
            >
              <div className="cs__halo" aria-hidden="true" />
              <div className="cs__floats" aria-hidden="true">
                <AnimatePresence initial={false}>
                  {floats.map((f, i) => (
                    <FloatItem key={`${product.id}:${i}`} el={f} index={i} reduce={reduce} />
                  ))}
                </AnimatePresence>
              </div>
              {catalog.map((item, i) => (
                <Slide
                  key={item.id}
                  item={item}
                  index={i}
                  pos={pos}
                  size={size}
                  narrow={narrow}
                  current={i === active}
                  onPick={() => pick(i)}
                />
              ))}
            </div>

            <button type="button" className="cs__arrow cs__arrow--prev" onClick={() => step(-1)} aria-label={t.prev}>
              <ArrowLeft size={24} strokeWidth={2} aria-hidden="true" />
            </button>
            <button type="button" className="cs__arrow cs__arrow--next" onClick={() => step(1)} aria-label={t.next}>
              <ArrowRight size={24} strokeWidth={2} aria-hidden="true" />
            </button>
            <p className="cs__hint" data-hidden={touched} aria-hidden="true">
              <MoveHorizontal size={18} strokeWidth={2} aria-hidden="true" />
              {t.hint}
            </p>
          </div>

          <div className="cs__unit">
            <div className="cs__title" aria-hidden="true">
              <span className="cs__title-in" key={`in-${view.cur}`}>
                <Letters text={catalog[view.cur].name} />
              </span>
              {view.prev !== null ? (
                <span className="cs__title-out" key={`out-${view.prev}`}>
                  <Letters text={catalog[view.prev].name} />
                </span>
              ) : null}
            </div>
            <div className="cs__info">
              {catalog.map((p, i) => (
                <Panel key={p.id} product={p} on={i === active} />
              ))}
            </div>
          </div>

          <div className="cs__nav">
            <p className="cs__count num" aria-hidden="true">
              <span className="cs__count-n" key={active}>
                {num(active + 1)}
              </span>
              <span className="cs__count-of"> / {num(N)}</span>
            </p>
            <ul className="cs__thumbs" ref={thumbsRef} aria-label={t.jumpLabel}>
              {catalog.map((p, i) => (
                <li key={p.id}>
                  <button type="button" className="cs__thumb" aria-label={p.name} aria-current={i === active ? "true" : undefined} onClick={() => pick(i)}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- miniatura decorativa */}
                    <img src={p.image.src} alt="" width={56} height={56} loading="lazy" decoding="async" draggable={false} style={{ background: p.themeColor }} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <p className="visually-hidden" role="status" aria-live="polite">
            {t.pick(product.name, active + 1, N)}
          </p>
          {product.isDemo ? <p className="cs__note">{t.note}</p> : null}
        </div>
      </div>
    </section>
  );
}
