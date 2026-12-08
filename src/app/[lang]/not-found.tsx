"use client";

import Link from "next/link";
import { useDict, useLocale } from "@/components/LocaleProvider";
import { localePath } from "@/lib/i18n";

export default function NotFound() {
  const t = useDict();
  const locale = useLocale();
  return (
    <main id="contingut" className="field field--paper notfound">
      <div className="container">
        <h1 className="notfound__title">{t.notFound.title}</h1>
        <p className="lead-text">{t.notFound.text}</p>
        <p>
          <Link className="link-tija" href={localePath(locale, "/")}>
            {t.notFound.home}
          </Link>
        </p>
      </div>
    </main>
  );
}
