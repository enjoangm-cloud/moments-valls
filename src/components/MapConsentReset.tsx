"use client";

import { useMapConsent } from "@/lib/map-consent";
import { useDict } from "@/components/LocaleProvider";

/** Permet retirar el consentiment del mapa (esborra la preferència guardada al navegador). */
export function MapConsentReset() {
  const { consent, revoke } = useMapConsent();
  const t = useDict().legalPage;
  return (
    <div className="legal__reset">
      <p aria-live="polite">{consent ? t.consentOn : t.consentOff}</p>
      {consent ? (
        <button type="button" className="btn btn--ghost" onClick={revoke}>
          {t.consentRevoke}
        </button>
      ) : null}
    </div>
  );
}
