import { notFound } from "next/navigation";

export const dynamicParams = true;

/** Qualsevol ruta desconeguda dins d'un idioma acaba al 404 d'aquell idioma. */
export default function CatchAll() {
  notFound();
}
