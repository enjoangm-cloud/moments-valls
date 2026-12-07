import Link from "next/link";
import { MapPin, Phone, UtensilsCrossed } from "lucide-react";
import { business, telHref } from "@/data/business";
import type { Dictionary } from "@/content/ca";

/** Barra inferior discreta, només en mòbil: els tres camins principals a un toc. */
export function MobileBar({ t }: { t: Dictionary }) {
  return (
    <nav className="mobile-bar" aria-label={t.mobileBar.label}>
      <Link href="/carta" className="mobile-bar__item">
        <UtensilsCrossed size={20} strokeWidth={1.75} aria-hidden="true" />
        <span>{t.mobileBar.menu}</span>
      </Link>
      <a href={telHref} className="mobile-bar__item">
        <Phone size={20} strokeWidth={1.75} aria-hidden="true" />
        <span>{t.mobileBar.call}</span>
      </a>
      <a href={business.maps.directionsUrl} target="_blank" rel="noopener noreferrer" className="mobile-bar__item">
        <MapPin size={20} strokeWidth={1.75} aria-hidden="true" />
        <span>{t.mobileBar.directions}</span>
      </a>
    </nav>
  );
}
