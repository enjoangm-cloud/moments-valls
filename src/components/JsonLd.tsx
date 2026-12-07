/**
 * Dades estructurades (JSON-LD). No s'executa com a codi: és un bloc de dades que el navegador no interpreta.
 * Escapem "<" perquè cap valor pugui tancar l'etiqueta <script> (defensa en profunditat; les dades són estàtiques).
 */
export function JsonLd({ data }: { data: object }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
