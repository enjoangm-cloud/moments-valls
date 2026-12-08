/**
 * Idiomes de la web: català (per defecte, a l'arrel `/`), castellà (`/es`) i anglès (`/en`).
 * El català no porta prefix a la URL (així no canvia cap enllaç existent); `src/proxy.ts` el reescriu internament a `/ca`.
 */
export const locales = ["ca", "es", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "ca";

export function isLocale(v: string | undefined | null): v is Locale {
  return !!v && (locales as readonly string[]).includes(v);
}

export const htmlLang: Record<Locale, string> = { ca: "ca", es: "es", en: "en" };
export const ogLocale: Record<Locale, string> = { ca: "ca_ES", es: "es_ES", en: "en_GB" };
export const languageNames: Record<Locale, { short: string; long: string }> = {
  ca: { short: "CA", long: "Català" },
  es: { short: "ES", long: "Español" },
  en: { short: "EN", long: "English" },
};

/** Converteix una ruta sense idioma («/carta», «/#cataleg», «/») a la ruta de l'idioma. */
export function localePath(locale: Locale, href: string): string {
  if (/^(https?:|mailto:|tel:)/.test(href)) return href;
  const hashAt = href.indexOf("#");
  const path = hashAt === -1 ? href : href.slice(0, hashAt);
  const hash = hashAt === -1 ? "" : href.slice(hashAt);
  const base = path === "" ? "/" : path;
  if (locale === defaultLocale) return `${base}${hash}`;
  return `/${locale}${base === "/" ? "" : base}${hash}`;
}

/** Treu el prefix d'idioma d'una ruta del navegador: «/es/carta» → «/carta». */
export function stripLocale(pathname: string): string {
  const m = pathname.match(/^\/(ca|es|en)(\/.*)?$/);
  return m ? m[2] || "/" : pathname;
}

/** hreflang: totes les versions d'una ruta (sense prefix). */
export function languageAlternates(path: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const l of locales) out[htmlLang[l]] = localePath(l, path);
  out["x-default"] = localePath(defaultLocale, path);
  return out;
}
