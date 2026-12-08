"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDict, useLocale } from "@/components/LocaleProvider";
import { languageNames, localePath, locales, stripLocale, htmlLang } from "@/lib/i18n";

/** Selector d'idioma: enllaços reals a la mateixa pàgina en cada idioma (funciona sense JavaScript i es pot indexar). */
export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const locale = useLocale();
  const t = useDict();
  const rest = stripLocale(usePathname() || "/");
  return (
    <ul className={`lang ${className}`.trim()} aria-label={t.nav.langLabel}>
      {locales.map((l) => (
        <li key={l}>
          <Link
            href={localePath(l, rest)}
            prefetch={false}
            hrefLang={htmlLang[l]}
            lang={htmlLang[l]}
            aria-current={l === locale ? "true" : undefined}
            aria-label={languageNames[l].long}
            className="lang__link"
          >
            {languageNames[l].short}
          </Link>
        </li>
      ))}
    </ul>
  );
}
