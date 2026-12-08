"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { business, telHref } from "@/data/business";
import { useDict, useLocale } from "@/components/LocaleProvider";
import { localePath } from "@/lib/i18n";

/** Barra inferior només en mòbil: apareix quan el hero ja no és visible. */
export function MobileBar() {
  const t = useDict();
  const locale = useLocale();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const hero = document.getElementById("inici");
    const foot = document.querySelector("footer");
    if (!hero) return;
    let heroIn = true;
    let footIn = false;
    const apply = () => setShow(!heroIn && !footIn);
    const a = new IntersectionObserver(([e]) => { heroIn = e.isIntersecting; apply(); });
    const b = new IntersectionObserver(([e]) => { footIn = e.isIntersecting; apply(); }, { threshold: 0.35 });
    a.observe(hero);
    if (foot) b.observe(foot);
    return () => { a.disconnect(); b.disconnect(); };
  }, []);
  return (
    <nav className="mobilebar" data-show={show} aria-label={t.mobileBar.label}>
      <Link href={localePath(locale, "/#cataleg")} prefetch={false} className="mobilebar__item mobilebar__item--main">
        <span>{t.mobileBar.menu}</span>
      </Link>
      <a href={telHref} className="mobilebar__item">
        <span>{t.mobileBar.call}</span>
      </a>
      <a href={business.maps.directionsUrl} target="_blank" rel="noopener noreferrer" className="mobilebar__item">
        <span>{t.mobileBar.directions}</span>
      </a>
    </nav>
  );
}
