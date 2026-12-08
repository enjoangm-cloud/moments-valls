"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Phone } from "lucide-react";
import { RetolLinia } from "@/components/art/Art";
import { business, telHref } from "@/data/business";
import type { Dictionary } from "@/content/ca";
import { useDict, useLocale } from "@/components/LocaleProvider";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { localePath } from "@/lib/i18n";

/** Marca l'enllaç de la pàgina actual o, a la home, la secció visible. */
function linkCurrent(href: string, pathname: string, active: string): "page" | "location" | undefined {
  const [path, hash] = href.split("#");
  if (!hash) return pathname === path ? "page" : undefined;
  return pathname === path && active === hash ? "location" : undefined;
}

const SECTIONS = ["floristeria", "qui-som", "carta", "ressenyes", "contacte"];

export function Nav({ nav }: { nav: Dictionary["nav"] }) {
  const pathname = usePathname();
  const locale = useLocale();
  const directions = useDict().contact.directions;
  const home = localePath(locale, "/");
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const [active, setActive] = useState("");
  const wrap = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const hero = document.getElementById("inici");
    if (!hero) return;
    const io = new IntersectionObserver(([e]) => setSolid(!e.isIntersecting), { rootMargin: "-72px 0px 0px 0px" });
    io.observe(hero);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      let current = "";
      for (const id of SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (!open) {
      delete root.dataset.menu;
      return;
    }
    root.dataset.menu = "open";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
        return;
      }
      if (e.key !== "Tab" || !wrap.current) return;
      const f = Array.from(wrap.current.querySelectorAll<HTMLElement>("a[href], button")).filter((n) => n.getClientRects().length > 0);
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      delete root.dataset.menu;
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className="nav" data-solid={solid || open || pathname !== home} ref={wrap}>
      <a className="skip-link" href="#contingut">
        {nav.skip}
      </a>
      <div className="container nav__bar">
        <Link className="nav__brand" href={home} prefetch={false} onClick={close}>
          <span className="visually-hidden">{business.shortName}</span>
          <span className="nav__word" aria-hidden="true">
            {[...business.shortName].map((ch, n) => (
              <span key={n} className="nav__letter" style={{ "--n": n } as React.CSSProperties}>
                {ch}
              </span>
            ))}
          </span>
        </Link>
        <nav className="nav__links" aria-label={nav.label}>
          {nav.links.map((l) => {
            const href = localePath(locale, l.href);
            return (
              <a key={l.href} href={href} className="nav__link" aria-current={linkCurrent(href, pathname, active)}>
                {l.label}
              </a>
            );
          })}
        </nav>
        <div className="nav__right">
          <LanguageSwitcher className="nav__lang" />
          <a className="nav__phone" href={telHref}>
            <Phone size={16} strokeWidth={2.25} aria-hidden="true" />
            {business.phone.display}
          </a>
          <a href={telHref} className="btn btn--retol btn--sm">
            <span>{nav.cta}</span>
          </a>
        </div>
        <button
          ref={toggle}
          type="button"
          className="nav__toggle"
          aria-expanded={open}
          aria-controls="menu-mobil"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? nav.close : nav.menu}
        </button>
      </div>
      <div id="menu-mobil" className="sheet" data-open={open} {...(!open ? { inert: true } : {})} role="dialog" aria-label={nav.menuLabel}>
        <nav className="sheet__links" aria-label={nav.label}>
          {nav.links.map((l, i) => (
            <a key={l.href} href={localePath(locale, l.href)} onClick={close} style={{ "--i": i } as React.CSSProperties}>
              {l.label}
            </a>
          ))}
        </nav>
        <RetolLinia className="sheet__art" aria-hidden="true" />
        <div className="sheet__foot">
          <p className="sheet__address">
            {business.address.street}, {business.address.postalCode} {business.address.city}
          </p>
          <a className="sheet__phone" href={telHref}>
            {business.phone.display}
          </a>
          <a className="link-tija" href={business.maps.directionsUrl} target="_blank" rel="noopener noreferrer">
            {directions}
          </a>
          <LanguageSwitcher className="sheet__lang" />
        </div>
      </div>
    </header>
  );
}
