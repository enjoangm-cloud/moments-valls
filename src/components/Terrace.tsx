import { Frame } from "@/components/Frame";
import { SeparadorTija } from "@/components/art/Art";
import type { Dictionary } from "@/content/ca";

export function Terrace({ t }: { t: Dictionary }) {
  return (
    <section id="qui-som" className="field field--paper terrace">
      <div className="container terrace__grid">
        <div className="terrace__text">
          <h2 className="terrace__title">
            {t.terrace.title.map((line, i) => (
              <span key={line} className="terrace__line" data-step={i}>
                {line}{" "}
              </span>
            ))}
          </h2>
          <p className="lead-text">{t.terrace.body}</p>
          <p className="services-line">{t.terrace.services}</p>
        </div>
        <div className="terrace__main">
          <Frame slug="vermut-olives-terrassa" sizes="(min-width: 1024px) 480px, 84vw" mask="tassa" ratio="3 / 4" reveal />
        </div>
        <div className="terrace__second">
          <Frame slug="pota-de-pop" sizes="(min-width: 1024px) 250px, 56vw" ratio="3 / 2" reveal />
        </div>
        <SeparadorTija className="terrace__sep" aria-hidden="true" />
      </div>
    </section>
  );
}
