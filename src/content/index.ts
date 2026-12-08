import { ca, type Dictionary } from "./ca";
import { es } from "./es";
import { en } from "./en";
import type { Locale } from "@/lib/i18n";

export type { Dictionary };

const dictionaries: Record<Locale, Dictionary> = { ca, es, en };

export function getDictionary(locale: Locale = "ca"): Dictionary {
  return dictionaries[locale];
}
