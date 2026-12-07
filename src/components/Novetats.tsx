import { activeNovetats } from "@/data/novetats";

const KIND: Record<string, string> = { novetat: "Novetat", promocio: "Promoció", "flor-del-moment": "Flor del moment" };

/**
 * Secció «Novetats / Promocions / Flors del moment». No renderitza res mentre no hi hagi contingut
 * publicat: la demo no mostra seccions buides ni promocions inventades.
 */
export function Novetats() {
  const items = activeNovetats();
  if (!items.length) return null;
  return (
    <section id="novetats" className="field field--paper novetats">
      <div className="container">
        <h2 className="novetats__title">Novetats</h2>
        <ul className="novetats__list">
          {items.map((n) => (
            <li key={n.id} className="novetat">
              <p className="novetat__kind">{KIND[n.kind]}</p>
              <h3 className="novetat__title">{n.title}</h3>
              <p>{n.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
