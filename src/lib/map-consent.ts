"use client";

import { useCallback, useSyncExternalStore } from "react";
import { MAP_CONSENT_KEY } from "@/data/legal";

/**
 * Consentiment per carregar el mapa de Google (tercer). Es guarda a localStorage només quan la persona
 * prem "Carrega el mapa": és una preferència que ha demanat, no un seguiment. Es pot retirar des de la
 * política de cookies. El servidor i la primera pintura sempre són "no consentit".
 */
const EVENT = "moments:map-consent";

function read(): boolean {
  try {
    return window.localStorage.getItem(MAP_CONSENT_KEY) === "1";
  } catch {
    return false;
  }
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useMapConsent() {
  const consent = useSyncExternalStore(subscribe, read, () => false);
  const grant = useCallback(() => {
    try {
      window.localStorage.setItem(MAP_CONSENT_KEY, "1");
    } catch {
      /* mode privat sense emmagatzematge: el mapa es carrega igualment aquesta sessió */
    }
    window.dispatchEvent(new Event(EVENT));
  }, []);
  const revoke = useCallback(() => {
    try {
      window.localStorage.removeItem(MAP_CONSENT_KEY);
    } catch {
      /* res a esborrar */
    }
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return { consent, grant, revoke };
}
