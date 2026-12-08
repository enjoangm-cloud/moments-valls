"use client";

import Link from "next/link";
import { Fragment, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { List, Phone, Search, X } from "lucide-react";
import { business, telHref } from "@/data/business";
import { formatPrice, normalize, type CartaCategory, type CartaGroup, type CartaItem, type SizePrice } from "@/data/carta";
import { getCarta } from "@/data/carta.i18n";
import { useDict, useLocale } from "@/components/LocaleProvider";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { localePath } from "@/lib/i18n";
import { Brot, Margarida } from "@/components/art/Art";
import { countItems } from "@/lib/carta-utils";
import { searchCarta } from "@/lib/carta-search";

/* ---------- cerca ---------- */

const emptyResult = (categories: CartaCategory[]) => ({ categories, similar: [] as CartaCategory[], terms: [] as string[], corrections: [] as { from: string; to: string }[] });

/** Ressalta el text coincident (insensible a accents i a «·»), conservant el text original. */
function mark(text: string, ws: string[]): ReactNode {
  if (!ws.length) return text;
  const chars = Array.from(text);
  let norm = "";
  const map: number[] = [];
  chars.forEach((ch, i) => {
    for (const n of normalize(ch)) {
      norm += n;
      map.push(i);
    }
  });
  const hit = new Array<boolean>(chars.length).fill(false);
  for (const w of ws) {
    let from = 0;
    for (;;) {
      const at = norm.indexOf(w, from);
      if (at < 0) break;
      for (let k = at; k < at + w.length; k++) hit[map[k]] = true;
      from = at + w.length;
    }
  }
  const out: ReactNode[] = [];
  let buf = "";
  let on = false;
  const flush = (key: number) => {
    if (!buf) return;
    out.push(on ? <mark key={key}>{buf}</mark> : <Fragment key={key}>{buf}</Fragment>);
    buf = "";
  };
  chars.forEach((ch, i) => {
    if (hit[i] !== on) {
      flush(i);
      on = hit[i];
    }
    buf += ch;
  });
  flush(chars.length);
  return out;
}

/* ---------- presentació ---------- */

function SizesLine({ sizes }: { sizes: SizePrice[] }) {
  const t = useDict();
  const locale = useLocale();
  return (
    <p className="csizes num" aria-label={t.carta.sizesLabel}>
      {sizes.map((s) => (
        <span key={s.label}>
          <span className="csizes__label">{s.label}</span> <strong>{formatPrice(s.amount, locale)}</strong>
        </span>
      ))}
    </p>
  );
}

function Dish({ item, ws }: { item: CartaItem; ws: string[] }) {
  const locale = useLocale();
  const price = item.price !== undefined ? formatPrice(item.price, locale) : item.sizes ? "" : (item.priceNote ?? "");
  return (
    <li className="cdish">
      <div className="cdish__main">
        <p className="cdish__name">
          {mark(item.name, ws)}
          {item.badge ? <span className="cbadge">{mark(item.badge, ws)}</span> : null}
        </p>
        {item.description ? <p className="cdish__desc">{mark(item.description, ws)}</p> : null}
        {item.sizes ? <SizesLine sizes={item.sizes} /> : null}
      </div>
      {price ? <p className="cdish__price num">{price}</p> : null}
    </li>
  );
}

function Group({ group, ws }: { group: CartaGroup; ws: string[] }) {
  const plain = !group.sizes && group.items.every((i) => i.price === undefined && !i.sizes && !i.priceNote);
  const dup = group.items.length === 1 && group.items[0].name === group.title;
  return (
    <div className={plain ? "cgroup cgroup--plain" : "cgroup"}>
      {group.title && !dup ? <h3 className="cgroup__title">{group.title}</h3> : null}
      {group.tagline ? <p className="cgroup__note">{group.tagline}</p> : null}
      {group.sizes ? <SizesLine sizes={group.sizes} /> : null}
      {group.note ? <p className="cgroup__note">{group.note}</p> : null}
      <ul>
        {group.items.map((item) => (
          <Dish key={item.id} item={item} ws={ws} />
        ))}
      </ul>
    </div>
  );
}

function Category({ category, ws, active, arrived }: { category: CartaCategory; ws: string[]; active: boolean; arrived: boolean }) {
  return (
    <section id={category.id} className="ccat" data-category={category.id} data-active={active} data-arrive={arrived} aria-labelledby={`${category.id}-title`}>
      <h2 id={`${category.id}-title`} className="ccat__title">
        <span>{category.name}</span>
        <Brot className="ccat__brot" aria-hidden="true" />
      </h2>
      {category.tagline ? <p className="ccat__tagline">{category.tagline}</p> : null}
      {category.highlight ? (
        <aside className="chigh">
          <p className="chigh__title">{category.highlight.title}</p>
          <p>{category.highlight.text}</p>
          <p className="chigh__price">{category.highlight.price}</p>
        </aside>
      ) : null}
      {category.groups.map((g) => (
        <Group key={g.id} group={g} ws={ws} />
      ))}
    </section>
  );
}

/** Plats semblants a la cerca (sense id ni scroll-spy: no són seccions de la carta). */
function SimilarCategory({ category, ws }: { category: CartaCategory; ws: string[] }) {
  return (
    <section className="ccat ccat--similar" aria-label={category.name}>
      <h3 className="ccat__subtitle">{category.name}</h3>
      {category.groups.map((g) => (
        <Group key={g.id} group={g} ws={ws} />
      ))}
    </section>
  );
}

/* ---------- aplicació ---------- */

const subscribe = (cb: () => void) => {
  window.addEventListener("popstate", cb);
  return () => window.removeEventListener("popstate", cb);
};
const urlQuery = () => new URLSearchParams(window.location.search).get("q") ?? "";

export function CartaApp() {
  const locale = useLocale();
  const t = useDict();
  const carta = useMemo(() => getCarta(locale), [locale]);
  const reduce = useReducedMotion();
  const fromUrl = useSyncExternalStore(subscribe, urlQuery, () => "");
  const [typed, setTyped] = useState<string | null>(null);
  const query = typed ?? fromUrl;
  const deferred = useDeferredValue(query);
  const [active, setActive] = useState(carta.categories[0].id);
  const [arrived, setArrived] = useState("");
  const [sheet, setSheet] = useState(false);
  const lock = useRef(0);
  const tabsRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const catBtn = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  const found = useMemo(() => (deferred.trim() ? searchCarta(carta.categories, deferred, locale) : emptyResult(carta.categories)), [deferred, carta, locale]);
  const ws = found.terms;
  const visible = found.categories;
  const similar = found.similar;
  const count = useMemo(() => visible.reduce((n, c) => n + countItems(c), 0), [visible]);
  const searching = deferred.trim().length > 0;

  // Scroll-spy: la categoria activa és l'última la capçalera de la qual ja ha passat de la barra fixa.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (Date.now() < lock.current) return;
      const secs = Array.from(document.querySelectorAll<HTMLElement>("[data-category]"));
      if (!secs.length) return;
      let cur = secs[0];
      for (const s of secs) if (s.getBoundingClientRect().top <= 120) cur = s;
      setActive(cur.dataset.category ?? "");
    };
    const onScroll = () => {
      if (Date.now() < lock.current) lock.current = Date.now() + 160;
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    const first = window.setTimeout(update, 160);
    const settle = window.setInterval(() => {
      if (lock.current && Date.now() >= lock.current) {
        lock.current = 0;
        update();
      }
    }, 200);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearInterval(settle);
      window.clearTimeout(first);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // La pestanya activa es porta al centre de la fila (només dins del contenidor).
  useEffect(() => {
    const box = tabsRef.current;
    if (!box || box.scrollWidth <= box.clientWidth) return;
    const el = box.querySelector<HTMLElement>(`[data-tab="${active}"]`);
    if (!el) return;
    box.scrollTo({ left: el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
  }, [active, reduce]);

  // Enllaços directes /carta#vermuts: el navegador ja hi fa scroll (el contingut va al servidor).
  // El teclat tàctil puja la barra inferior (visualViewport).
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const fit = () => {
      const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      document.documentElement.style.setProperty("--kb", `${kb}px`);
    };
    vv.addEventListener("resize", fit);
    vv.addEventListener("scroll", fit);
    return () => {
      vv.removeEventListener("resize", fit);
      vv.removeEventListener("scroll", fit);
      document.documentElement.style.removeProperty("--kb");
    };
  }, []);

  // Full inferior de categories: Esc, focus i bloqueig d'scroll.
  useEffect(() => {
    if (!sheet) return;
    const root = document.documentElement;
    root.dataset.menu = "open";
    const first = sheetRef.current?.querySelector<HTMLElement>("button, a");
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSheet(false);
        catBtn.current?.focus();
      }
      if (e.key === "Tab" && sheetRef.current) {
        const f = Array.from(sheetRef.current.querySelectorAll<HTMLElement>("button, a[href]"));
        if (!f.length) return;
        const a = f[0];
        const z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) {
          e.preventDefault();
          z.focus();
        } else if (!e.shiftKey && document.activeElement === z) {
          e.preventDefault();
          a.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      delete root.dataset.menu;
    };
  }, [sheet]);

  const go = useCallback(
    (id: string) => {
      const run = () => {
        const el = document.getElementById(id);
        if (!el) return;
        lock.current = Date.now() + 900;
        setActive(id);
        setArrived(id);
        el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        history.replaceState(null, "", `${window.location.pathname}#${id}`);
      };
      if (searching) {
        setTyped("");
        history.replaceState(null, "", window.location.pathname);
        window.setTimeout(run, 60);
      } else run();
    },
    [reduce, searching],
  );

  const onSearch = (v: string) => {
    setTyped(v);
    const url = v.trim() ? `${window.location.pathname}?q=${encodeURIComponent(v.trim())}` : window.location.pathname;
    history.replaceState(null, "", url);
  };

  // Gest cap avall per tancar el full inferior.
  const drag = useRef<number | null>(null);

  return (
    <div className="carta-page">
      <div className="carta-shell">
        <div className="carta-side">
          <header className="carta-head">
            <div className="carta-head__row">
              <Link href={localePath(locale, "/")} prefetch={false} className="carta-brand">
                {business.shortName}
              </Link>
              <LanguageSwitcher className="carta-lang" />
              <a href={telHref} className="carta-call" aria-label={t.carta.callLabel}>
                <Phone size={20} strokeWidth={2.25} aria-hidden="true" />
              </a>
            </div>
            <h1 className="carta-title">{t.carta.title}</h1>
            <p className="carta-notes">
              {t.carta.footnote} {t.carta.allergens}
            </p>
          </header>

          <div className="carta-bar">
            <form className="carta-search" role="search" onSubmit={(e) => e.preventDefault()}>
              <label htmlFor="carta-q" className="visually-hidden">
                {t.carta.searchLabel}
              </label>
              <Search size={18} strokeWidth={2.25} aria-hidden="true" className="carta-search__icon" />
              <input id="carta-q" ref={inputRef} type="search" inputMode="search" enterKeyHint="search" autoComplete="off" spellCheck={false} placeholder={t.carta.searchPlaceholder} value={query} onChange={(e) => onSearch(e.target.value)} />
              {query ? (
                <button type="button" className="carta-search__clear" aria-label={t.carta.clear} onClick={() => { onSearch(""); inputRef.current?.focus(); }}>
                  <X size={18} strokeWidth={2.25} aria-hidden="true" />
                </button>
              ) : null}
            </form>
            <button ref={catBtn} type="button" className="carta-catbtn" aria-haspopup="dialog" aria-expanded={sheet} onClick={() => setSheet(true)}>
              <List size={18} strokeWidth={2.25} aria-hidden="true" />
              {t.carta.categories}
            </button>
          </div>

          <nav className="carta-tabs" aria-label={t.carta.categoriesLabel}>
            <div ref={tabsRef} className="carta-tabs__list">
              {carta.categories.map((c) => {
                const on = !searching && active === c.id;
                return (
                  <a key={c.id} href={`#${c.id}`} data-tab={c.id} className="ctab" aria-current={on ? "true" : undefined} onClick={(e) => { e.preventDefault(); go(c.id); }}>
                    <span className="ctab__label">{c.name}</span>
                    <Brot className="ctab__brot" aria-hidden="true" />
                    {on ? <motion.span layoutId="carta-active" className="ctab__bg" transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 42 }} /> : null}
                  </a>
                );
              })}
            </div>
          </nav>
        </div>

        <main id="contingut" className="carta-list" data-searching={searching}>
          <p className="visually-hidden" role="status" aria-live="polite">
            {searching ? (count === 0 && similar.length > 0 ? t.carta.noExactTitle(deferred.trim()) : t.carta.results(count)) : ""}
          </p>
          {searching && count > 0 ? <p className="carta-count num">{t.carta.results(count)}</p> : null}
          {searching && found.corrections.length > 0 ? (
            <p className="carta-count carta-fix" role="status">
              {t.carta.corrected(found.corrections)}
            </p>
          ) : null}
          {visible.length === 0 && similar.length === 0 ? (
            <div className="cempty">
              <Margarida className="cempty__art" aria-hidden="true" />
              <p className="cempty__title">{t.carta.noResultsTitle(deferred.trim())}</p>
              <p>{t.carta.noResultsHelp}</p>
              <p className="cempty__suggest">
                {t.carta.suggestions.map((s) => (
                  <button key={s} type="button" className="link-tija" onClick={() => onSearch(s)}>
                    {s}
                  </button>
                ))}
              </p>
            </div>
          ) : (
            <>
              {visible.length === 0 ? <p className="cempty__title cempty__title--inline">{t.carta.noExactTitle(deferred.trim())}</p> : null}
              {visible.map((c) => (
                <Category key={c.id} category={c} ws={ws} active={!searching && active === c.id} arrived={arrived === c.id} />
              ))}
              {similar.length > 0 ? (
                <div className="csimilar">
                  <h2 className="csimilar__title">{visible.length === 0 ? t.carta.similarHelp : t.carta.alsoLike}</h2>
                  {similar.map((c) => (
                    <SimilarCategory key={c.id} category={c} ws={ws} />
                  ))}
                </div>
              ) : null}
            </>
          )}
          <footer className="carta-foot">
            <p>{t.carta.footnote}</p>
            <p>{t.carta.allergens}</p>
            <a href={telHref} className="link-tija num">
              {business.phone.display}
            </a>
          </footer>
        </main>
      </div>

      <div className="csheet" data-open={sheet} {...(!sheet ? { inert: true } : {})}>
        <button type="button" className="csheet__scrim" tabIndex={-1} aria-label={t.carta.closeSheet} onClick={() => setSheet(false)} />
        <div
          ref={sheetRef}
          className="csheet__panel"
          role="dialog"
          aria-modal="true"
          aria-label={t.carta.categoriesLabel}
          onTouchStart={(e) => { drag.current = e.touches[0].clientY; }}
          onTouchMove={(e) => {
            if (drag.current !== null && e.touches[0].clientY - drag.current > 70) {
              drag.current = null;
              setSheet(false);
            }
          }}
          onTouchEnd={() => { drag.current = null; }}
        >
          <span className="csheet__grip" aria-hidden="true" />
          <ul>
            {carta.categories.map((c) => (
              <li key={c.id}>
                <a
                  href={`#${c.id}`}
                  className="csheet__row"
                  onClick={(e) => {
                    e.preventDefault();
                    setSheet(false);
                    go(c.id);
                  }}
                >
                  <span>{c.name}</span>
                  <span className="csheet__count num">{t.carta.count(countItems(c))}</span>
                </a>
              </li>
            ))}
          </ul>
          <button type="button" className="link-tija csheet__close" onClick={() => setSheet(false)}>
            {t.nav.close}
          </button>
        </div>
      </div>
    </div>
  );
}
