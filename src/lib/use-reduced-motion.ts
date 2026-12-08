import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/**
 * `prefers-reduced-motion` segur per a SSR: al servidor i en la primera hidratació val `false`
 * (mateix HTML que el servidor) i s'actualitza just després. Així no hi ha errors d'hidratació (React #418)
 * als components que renderitzen una versió diferent quan l'usuari demana menys moviment.
 */
export function useReducedMotionSafe(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
