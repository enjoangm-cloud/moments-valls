"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Menu, X } from "lucide-react";
import { business } from "@/data/business";
import type { Dictionary } from "@/content/ca";

export function Nav({ nav }: { nav: Dictionary["nav"] }) {
  const headerRef = useRef<HTMLElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Línia de separació només quan s'ha fet scroll (sense re-renderitzar).
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const onScroll = () => {
      header.dataset.scrolled = window.scrollY > 8 ? "true" : "false";
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const open = () => dialogRef.current?.showModal();
  const close = () => dialogRef.current?.close();

  return (
    <>
      <a className="skip-link" href="#contingut">
        {nav.skip}
      </a>
      <header ref={headerRef} className="nav" data-scrolled="false">
        <div className="container nav__inner">
          <Link href="/" className="brand" aria-label={`${business.name}, inici`}>
            <span className="brand__name">{business.shortName}</span>
            <span className="brand__descriptor">{business.descriptor}</span>
          </Link>

          <nav className="nav__links" aria-label={nav.label}>
            {nav.links.map((l) => (
              <Link key={l.href} href={l.href} className="nav__link">
                {l.label}
              </Link>
            ))}
          </nav>

          <Link href="/carta" className="btn btn--primary btn--sm nav__cta">
            {nav.cta}
          </Link>

          <button type="button" className="nav__toggle" onClick={open} aria-label={nav.openMenu}>
            <Menu size={26} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </header>

      <dialog ref={dialogRef} className="sheet" aria-label={nav.label}>
        <div className="sheet__top container">
          <span className="brand__name">{business.shortName}</span>
          <button type="button" className="nav__toggle nav__toggle--sheet" onClick={close} aria-label={nav.closeMenu}>
            <X size={28} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
        <nav className="sheet__nav container" aria-label={nav.label}>
          {nav.links.map((l) => (
            <Link key={l.href} href={l.href} className="sheet__link" onClick={close}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="sheet__cta container">
          <Link href="/carta" className="btn btn--lime" onClick={close}>
            {nav.cta}
          </Link>
        </div>
      </dialog>
    </>
  );
}
