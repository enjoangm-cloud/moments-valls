"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Phone, Search, X } from "lucide-react";
import { business, telHref } from "@/data/business";
import { carta, formatPrice, normalize, type CartaCategory, type CartaItem, type SizePrice } from "@/data/carta";
import { getDictionary } from "@/content/ca";

const t = getDictionary("ca");

/* ---------- cerca ---------- */

function itemMatches(item: CartaItem, q: string) {
  const hay = normalize([item.name, item.description ?? "", item.badge ?? ""].join(" "));
  return q.split(/\s+/).every((word) => hay.includes(word));
}

function filterCarta(query: string): CartaCategory[] {
  const q = normalize(query.trim());
  if (!q) return carta.categories;
  return carta.categories
    .map((category) => {
      const catHit = normalize(category.name).includes(q);
      const groups = category.groups
        .map((g) => ({ ...g, items: catHit ? g.items : g.items.filter((i) => itemMatches(i, q)) }))
        .filter((g) => g.items.length > 0);
      return { ...category, groups };
    })
    .filter((c) => c.groups.length > 0);
}

/* ---------- presentació ---------- */

function Price({ item }: { item: CartaItem }) {
  if (item.sizes) {
    return (
      <span className="price price--sizes num">
        {item.sizes.map((s) => (
          <span key={s.label}>
            <span className="price__size">{s.label}</span> {formatPrice(s.amount)}
          </span>
        ))}
      </span>
    );
  }
  if (item.price !== undefined) return <span className="price num">{formatPrice(item.price)}</span>;
  if (item.priceNote) return <span className="price num">{item.priceNote}</span>;
  return null;
}

function SizeHeader({ sizes }: { sizes: SizePrice[] }) {
  return (
    <ul className="sizes num" aria-label="Preus per mida">
      {sizes.map((s) => (
        <li key={s.label}>
          <span>{s.label}</span>
          <strong>{formatPrice(s.amount)}</strong>
        </li>
      ))}
    </ul>
  );
}

function Item({ item }: { item: CartaItem }) {
  return (
    <li className="dish">
      <div className="dish__main">
        <p className="dish__name">
          {item.name}
          {item.badge ? <span className="dish__badge">{item.badge}</span> : null}
        </p>
        {item.description ? <p className="dish__desc">{item.description}</p> : null}
        {item.allergens && item.allergens.length > 0 ? (
          <p className="dish__allergens">Al·lèrgens: {item.allergens.join(", ")}</p>
        ) : null}
      </div>
      <Price item={item} />
    </li>
  );
}

function Section({ category }: { category: CartaCategory }) {
  return (
    <section id={category.id} className="carta-section" aria-labelledby={`${category.id}-title`} data-category={category.id}>
      <header className="carta-section__head">
        <h2 id={`${category.id}-title`} className="carta-section__title">
          {category.name}
        </h2>
        {category.tagline ? <p className="carta-section__tagline">{category.tagline}</p> : null}
      </header>

      {category.highlight ? (
        <aside className="highlight">
          <p className="highlight__title">{category.highlight.title}</p>
          <p>{category.highlight.text}</p>
          <p className="highlight__price">{category.highlight.price}</p>
        </aside>
      ) : null}

      {category.groups.map((group) => (
        <div key={group.id} className="group">
          {group.title ? <h3 className="group__title">{group.title}</h3> : null}
          {group.tagline ? <p className="group__tagline">{group.tagline}</p> : null}
          {group.sizes ? <SizeHeader sizes={group.sizes} /> : null}
          {group.note ? <p className="group__note">{group.note}</p> : null}
          <ul className="dishes">
            {group.items.map((item) => (
              <Item key={item.id} item={item} />
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

/* ---------- aplicació ---------- */

export function CartaApp() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string>(carta.categories[0].id);
  const navRef = useRef<HTMLUListElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lockRef = useRef<number>(0);

  const visible = useMemo(() => filterCarta(query), [query]);
  const count = useMemo(() => visible.reduce((n, c) => n + c.groups.reduce((m, g) => m + g.items.length, 0), 0), [visible]);
  const searching = query.trim().length > 0;

  // Scroll-spy: la categoria activa és l'última la capçalera de la qual ja ha passat de la barra fixa.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (Date.now() < lockRef.current) return;
      const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-category]"));
      if (sections.length === 0) return;
      let current = sections[0];
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= 170) current = section;
      }
      setActive(current.dataset.category ?? "");
    };
    const onScroll = () => {
      // Mentre dura un salt des d'una pastilla, es manté la bloquejada fins que l'scroll s'atura.
      if (Date.now() < lockRef.current) lockRef.current = Date.now() + 160;
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    const first = window.setTimeout(update, 120); // enllaços directes (/carta#vermuts)
    const settle = window.setInterval(() => {
      if (lockRef.current && Date.now() >= lockRef.current) {
        lockRef.current = 0;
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

  // Mantén la pastilla activa visible dins la barra horitzontal (només al contenidor, mai a la pàgina).
  useEffect(() => {
    const nav = navRef.current;
    if (!nav || nav.scrollWidth <= nav.clientWidth) return;
    const el = nav.querySelector<HTMLElement>(`[data-chip="${active}"]`);
    if (!el) return;
    const target = el.offsetLeft - (nav.clientWidth - el.offsetWidth) / 2;
    nav.scrollTo({ left: target, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [active]);

  // Enllaços directes: /carta#vermuts porta a la categoria.
  useEffect(() => {
    const hash = decodeURIComponent(window.location.hash.slice(1));
    if (!hash) return;
    const el = document.getElementById(hash);
    if (el) el.scrollIntoView();
  }, []);

  const go = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    lockRef.current = Date.now() + 900;
    setActive(id);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);
  }, []);

  const clear = () => {
    setQuery("");
    inputRef.current?.focus();
  };

  return (
    <div className="carta-page">
      <header className="carta-top">
        <div className="carta-top__bar">
          <Link href="/" prefetch={false} className="carta-top__back" aria-label={t.carta.back}>
            <ArrowLeft size={22} strokeWidth={1.75} aria-hidden="true" />
          </Link>
          <div className="carta-top__brand">
            <span className="brand__name">{business.shortName}</span>
            <h1 className="carta-top__title">{t.carta.title}</h1>
          </div>
          <a href={telHref} className="carta-top__call" aria-label={t.carta.callLabel}>
            <Phone size={20} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>

        <form className="search" role="search" onSubmit={(e) => e.preventDefault()}>
          <label htmlFor="carta-search" className="visually-hidden">
            {t.carta.searchLabel}
          </label>
          <Search size={20} strokeWidth={1.75} aria-hidden="true" className="search__icon" />
          <input
            id="carta-search"
            ref={inputRef}
            type="search"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            spellCheck={false}
            placeholder={t.carta.searchPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query ? (
            <button type="button" className="search__clear" onClick={clear} aria-label={t.carta.clear}>
              <X size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>
          ) : null}
        </form>

        <nav className="cats" aria-label={t.carta.categoriesLabel}>
          <ul ref={navRef} className="cats__list">
            {visible.map((c) => (
              <li key={c.id}>
                <a
                  href={`#${c.id}`}
                  data-chip={c.id}
                  className="cat-chip"
                  aria-current={active === c.id ? "true" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    go(c.id);
                  }}
                >
                  {c.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main id="contingut" className="carta-main">
        <p className="results-count" role="status" aria-live="polite">
          {searching ? t.carta.results(count) : ""}
        </p>

        {visible.length === 0 ? (
          <div className="empty">
            <p className="empty__title">{t.carta.noResultsTitle(query.trim())}</p>
            <p>{t.carta.noResultsHelp}</p>
            <ul className="empty__suggestions">
              {t.carta.suggestions.map((s) => (
                <li key={s}>
                  <button type="button" className="cat-chip" onClick={() => setQuery(s)}>
                    {s}
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className="btn btn--secondary btn--sm" onClick={clear}>
              {t.carta.clear}
            </button>
          </div>
        ) : (
          visible.map((c) => <Section key={c.id} category={c} />)
        )}

        <footer className="carta-foot">
          <p>{carta.meta.footnote}</p>
          <p>{t.carta.allergens}</p>
          <p>
            <a href={telHref} className="text-link num">
              {business.phone.display}
            </a>
          </p>
        </footer>
      </main>
    </div>
  );
}
