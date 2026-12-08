"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Search } from "lucide-react";
import { Frame } from "@/components/Frame";
import { ArrowButton } from "@/components/Buttons";
import { Margarida } from "@/components/art/Art";
import { countItems, flatten, priceText, type FlatItem } from "@/lib/carta-utils";
import { searchCarta } from "@/lib/carta-search";
import type { PhotoSlug } from "@/data/photos";
import { useDict, useLocale } from "@/components/LocaleProvider";
import { localePath } from "@/lib/i18n";
import { getCarta } from "@/data/carta.i18n";

/** Fotos reals que corresponen a un plat que existeix a carta.ts (es comprova per id). */
const THUMBS: Record<string, PhotoSlug> = { "patates-braves": "patates-braves-aperol", "vermut-classic": "vermut-olives-terrassa" };

const MAX = 6;

export function CartaTaste() {
  const t = useDict();
  const locale = useLocale();
  const carta = getCarta(locale);
  const [active, setActive] = useState(carta.categories[0].id);
  const [q, setQ] = useState("");
  const reduce = useReducedMotion();
  const tabs = useRef<(HTMLAnchorElement | null)[]>([]);

  const category = carta.categories.find((c) => c.id === active) ?? carta.categories[0];
  const query = q.trim();
  // El mateix cercador que /carta: ignora accents i paraules buides, entén el castellà més comú,
  // corregeix errades i, si no hi ha coincidència exacta, proposa plats semblants.
  const result = query ? searchCarta(carta.categories, query, locale) : null;
  const found: FlatItem[] = result ? result.categories.flatMap(flatten) : [];
  const similar: FlatItem[] = result ? result.similar.flatMap(flatten) : [];
  const listed = found.length ? found : similar;
  const rows: FlatItem[] = query ? listed.slice(0, MAX) : flatten(category).slice(0, MAX);
  const total = query ? listed.length : countItems(category);
  const thumbKey = Object.keys(THUMBS).find((id) => flatten(category).some((f) => f.item.id === id));

  const onKey = (e: KeyboardEvent, i: number) => {
    const n = carta.categories.length;
    const next = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    setActive(carta.categories[next].id);
    setQ("");
    tabs.current[next]?.focus();
  };

  return (
    <section id="carta" className="field field--paper2 taste">
      <div className="container taste__grid">
        <div className="taste__head">
          <h2 className="taste__title">
            {t.taste.title.map((line) => (
              <span key={line} className="taste__line">
                {line}{" "}
              </span>
            ))}
          </h2>
          <p className="taste__lead">{t.taste.lead}</p>
        </div>

        <form className="taste__search search" action="/carta" method="get" role="search">
          <label className="visually-hidden" htmlFor="taste-q">
            {t.carta.searchLabel}
          </label>
          <input id="taste-q" name="q" type="search" autoComplete="off" enterKeyHint="search" placeholder={t.carta.searchPlaceholder} value={q} onChange={(e) => setQ(e.target.value)} />
          <button type="submit" className="search__go" aria-label={t.carta.searchLabel}>
            <Search size={20} strokeWidth={2.25} aria-hidden="true" />
          </button>
        </form>

        <div className="taste__panel pissarra">
          <div className="pissarra__tabs" role="tablist" aria-label={t.taste.tabsLabel}>
            {carta.categories.map((c, i) => {
              const on = !query && c.id === active;
              return (
                <a
                  key={c.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  href={`/carta#${c.id}`}
                  role="tab"
                  id={`taste-tab-${c.id}`}
                  aria-selected={on}
                  aria-controls="taste-panel"
                  tabIndex={on || (query && i === 0) ? 0 : -1}
                  className="pissarra__tab"
                  onClick={(e) => {
                    e.preventDefault();
                    setActive(c.id);
                    setQ("");
                  }}
                  onKeyDown={(e) => onKey(e, i)}
                >
                  {c.name}
                  {on ? <motion.span layoutId="taste-shelf" className="pissarra__shelf" transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 42 }} /> : null}
                </a>
              );
            })}
          </div>

          <div id="taste-panel" role="tabpanel" aria-labelledby={query ? undefined : `taste-tab-${active}`} aria-label={query ? t.carta.searchLabel : undefined} className="pissarra__body">
            <p className="visually-hidden" aria-live="polite">
              {query ? (found.length ? t.carta.results(found.length) : similar.length ? t.carta.noExactTitle(query) : t.carta.results(0)) : ""}
            </p>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={query ? "q" : active}
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, transition: { duration: 0.12 } }}
                transition={{ duration: reduce ? 0 : 0.22, ease: [0.22, 0.9, 0.24, 1] }}
              >
                {rows.length ? (
                  <>
                  {result && result.corrections.length > 0 ? <p className="dish__note">{t.carta.corrected(result.corrections)}</p> : null}
                  {query && !found.length ? <p className="dish__note">{t.carta.noExactTitle(query)} {t.carta.similarHelp}</p> : null}
                  <ul className="dishes">
                    {rows.map((r) => (
                      <li key={r.item.id} className="dish">
                        <div className="dish__main">
                          <p className="dish__name">{r.item.name}</p>
                          {query ? <p className="dish__cat">{r.category.name}</p> : r.item.description ? <p className="dish__desc">{r.item.description}</p> : null}
                        </div>
                        <p className="dish__price num">{priceText(r, t.taste.from, locale)}</p>
                      </li>
                    ))}
                  </ul>
                  </>
                ) : (
                  <div className="empty">
                    <Margarida className="empty__art" aria-hidden="true" />
                    <p className="empty__title">{t.carta.noResultsTitle(query)}</p>
                    <p className="empty__help">{t.carta.noResultsHelp}</p>
                    <p className="empty__suggest">
                      {t.carta.suggestions.map((s) => (
                        <button key={s} type="button" className="link-tija link-tija--paper" onClick={() => setQ(s)}>
                          {s}
                        </button>
                      ))}
                    </p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="pissarra__foot">
              {rows.length ? (
                query ? (
                  found.length > MAX ? (
                    <a className="link-tija link-tija--lime" href={`${localePath(locale, "/carta")}?q=${encodeURIComponent(query)}`}>
                      {t.taste.more(total)}
                    </a>
                  ) : (
                    <a className="link-tija link-tija--lime" href={`${localePath(locale, "/carta")}?q=${encodeURIComponent(query)}`}>
                      {t.taste.cta}
                    </a>
                  )
                ) : (
                  <a className="link-tija link-tija--lime" href={`${localePath(locale, "/carta")}#${category.id}`}>
                    {t.taste.seeAll(total)}
                  </a>
                )
              ) : null}
              {!query && thumbKey ? (
                <div className="pissarra__thumb" aria-hidden="true">
                  <Frame slug={THUMBS[thumbKey]} sizes="120px" mask="tassa" ratio="1 / 1" alt="" />
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="taste__cta">
          <ArrowButton href={localePath(locale, "/carta")}>{t.taste.cta}</ArrowButton>
          <p className="taste__note">{carta.meta.footnote}</p>
        </div>
      </div>
    </section>
  );
}
