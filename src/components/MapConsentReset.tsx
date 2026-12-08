"use client";

import { useMapConsent } from "@/lib/map-consent";

/** Permet retirar el consentiment del mapa (esborra la preferència guardada al navegador). */
export function MapConsentReset() {
  const { consent, revoke } = useMapConsent();
  return (
    <div className="legal__reset">
      <p aria-live="polite">{consent ? "Ara mateix has permès carregar el mapa de Google." : "Ara mateix el mapa de Google no es carrega."}</p>
      {consent ? (
        <button type="button" className="btn btn--ghost" onClick={revoke}>
          Retira el consentiment del mapa
        </button>
      ) : null}
    </div>
  );
}
