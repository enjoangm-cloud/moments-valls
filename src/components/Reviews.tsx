"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { Star } from "lucide-react";
import BlurText from "@/components/react-bits/BlurText/BlurText";
import { Frame } from "@/components/Frame";
import { CountUp } from "@/components/CountUp";
import { business } from "@/data/business";
import { reviews } from "@/data/reviews";
import { useDict } from "@/components/LocaleProvider";


export function Reviews() {
  const t = useDict();
  // La ressenya de la Laia Buixens és la que es mostra en entrar.
  const [i, setI] = useState(() => Math.max(0, reviews.findIndex((r) => r.author === "Laia Buixens")));
  const [touched, setTouched] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const value = (t.locale === "en" ? business.rating.value.toString() : business.rating.value.toString().replace(".", ","));

  const pick = (n: number, focus = false) => {
    setI(n);
    setTouched(true);
    if (focus) tabs.current[n]?.focus();
  };
  const onKey = (e: KeyboardEvent, n: number) => {
    const c = reviews.length;
    const to = e.key === "ArrowRight" ? (n + 1) % c : e.key === "ArrowLeft" ? (n - 1 + c) % c : e.key === "Home" ? 0 : e.key === "End" ? c - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    pick(to, true);
  };

  return (
    <section id="ressenyes" className="field field--ink reviews">
      <div className="container reviews__grid">
        <div className="reviews__figure">
          <p className="reviews__big num">
            <CountUp value={business.rating.value} decimal={t.locale === "en" ? "." : ","} start="view" />
          </p>
          <p className="reviews__context">
            <span>{t.reviews.ofFive}</span>
            <span className="reviews__provided">{t.reviews.provided}</span>
          </p>
          <span className="visually-hidden">{t.hero.ratingLabel(value, business.rating.count)}</span>
          <div className="reviews__cup">
            <Frame slug="cafe-galeta" sizes="220px" mask="tassa" ratio="1 / 1" alt="" />
          </div>
        </div>

        <div className="reviews__stage">
          <h2 className="reviews__title">{t.reviews.title}</h2>
          <div className="quote-stack">
            {reviews.map((r, n) => (
              <blockquote key={r.author} lang="ca" className="quote" data-on={n === i} id={`quote-${n}`} role="tabpanel" aria-labelledby={`rev-tab-${n}`}>
                <p className="quote__text">
                  {n === i && touched ? <BlurText key={`${i}-${touched}`} text={r.text} trigger="load" className="quote__blur" animateBy="words" delay={18} blur={6} distance={6} stepDuration={0.42} /> : r.text}
                </p>
              </blockquote>
            ))}
          </div>
          {t.reviews.originalNote ? <p className="reviews__origin">{t.reviews.originalNote}</p> : null}
          <div className="reviews__authors" role="tablist" aria-label={t.reviews.tabsLabel}>
            {reviews.map((r, n) => (
              <button key={r.author} ref={(el) => { tabs.current[n] = el; }} type="button" role="tab" id={`rev-tab-${n}`} aria-selected={n === i} aria-controls={`quote-${n}`} tabIndex={n === i ? 0 : -1} className="reviews__author" onClick={() => pick(n)} onKeyDown={(e) => onKey(e, n)}>
                {r.author}
              </button>
            ))}
          </div>
          <p className="reviews__stars">
            <span className="reviews__starrow" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} size={18} strokeWidth={2} fill={s <= reviews[i].stars ? "currentColor" : "none"} />
              ))}
            </span>
            <span>{t.reviews.given(reviews[i].author, reviews[i].stars)}</span>
          </p>
          <a className="link-tija link-tija--lime" href={business.maps.placeUrl} target="_blank" rel="noopener noreferrer">
            {t.reviews.link}
          </a>
        </div>
      </div>
    </section>
  );
}
