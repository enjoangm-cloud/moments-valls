import { business, telHref } from "@/data/business";
import { getDictionary } from "@/content";
import type { Locale } from "@/lib/i18n";

/**
 * Enllaç per encarregar un producte del catàleg.
 *
 * Opció A (activa): WhatsApp amb un missatge ja escrit pel producte. El client el veu i el pot
 * canviar abans d'enviar-lo: no s'envia res automàticament. Només s'usa el número si el propietari
 * ha confirmat que té WhatsApp (`business.whatsapp.confirmed`); si no, es torna a la trucada.
 *
 * Opció B (formulari web): NO s'activa a la web pública fins que hi hagi àrea privada, seguretat
 * i recepció d'encàrrecs operatives. La taula `order_requests` ja està preparada (vegeu docs/CATALEG.md).
 */
export function orderHref(product: { name: string; article: "el" | "la"; unit: "un" | "una" }, locale: Locale = "ca"): { href: string; channel: "whatsapp" | "phone" } {
  if (!business.whatsapp.confirmed) return { href: telHref, channel: "phone" };
  const text = getDictionary(locale).cataleg.whatsappMessage(product);
  return { href: `https://wa.me/${business.whatsapp.e164Digits}?text=${encodeURIComponent(text)}`, channel: "whatsapp" };
}

/** Enllaç genèric per escriure a Moments per WhatsApp (sense producte). `null` si el número no està confirmat. */
export function whatsappHref(text: string): string | null {
  if (!business.whatsapp.confirmed) return null;
  return `https://wa.me/${business.whatsapp.e164Digits}?text=${encodeURIComponent(text)}`;
}
