/**
 * Dades legals del titular. NO s'inventa res: tot el que el propietari encara no ha facilitat és `null`
 * i les pàgines legals ho mostren marcat com a "pendent" (vegeu docs/LEGAL.md amb la llista completa).
 * Quan es tinguin, només cal omplir-ho aquí.
 */
export const legal = {
  /** Nom i cognoms (autònom) o denominació social (societat) del titular de l'activitat. */
  holderName: null as string | null,
  /** NIF o CIF. */
  taxId: null as string | null,
  /** Domicili fiscal/social, si no coincideix amb el de l'establiment. */
  registeredAddress: null as string | null,
  /** Correu electrònic de contacte per a dubtes legals i per exercir drets de protecció de dades. */
  email: null as string | null,
  /** Dades del Registre Mercantil, només si el titular és una societat inscrita. */
  commercialRegistry: null as string | null,
  /** Data de la darrera revisió dels textos. */
  updatedOn: "8 de desembre de 2026",
} as const;

export const MAP_CONSENT_KEY = "moments-map-consent";
