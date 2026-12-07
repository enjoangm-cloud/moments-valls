import { Frame } from "@/components/Frame";
import { ScrollText } from "@/components/ScrollText";
import { Reveal } from "@/components/Reveal";
import { SeparadorTija } from "@/components/art/Art";
import type { Dictionary } from "@/content/ca";

export function Terrace({ t }: { t: Dictionary }) {
  return (
    <section id="qui-som" className="field field--lime terrace">
      <div className="container terrace__grid">
        <div className="terrace__text">
          <h2 className="terrace__title">
            {t.terrace.title.map((line, i) => (
              <span key={line} className="terrace__line" data-step={i}>
                <ScrollText text={line} />{" "}
              </span>
            ))}
          </h2>
          <Reveal as="p" className="lead-text" delay={120}>
            {t.terrace.body}
          </Reveal>
          <Reveal as="p" className="services-line" delay={220}>
            {t.terrace.services}
          </Reveal>
        </div>
        <div className="terrace__main">
          <Frame slug="vermut-olives-terrassa" sizes="(min-width: 1024px) 480px, 84vw" mask="tassa" ratio="3 / 4" reveal />
        </div>
        <SeparadorTija className="terrace__sep" aria-hidden="true" />
      </div>
    </section>
  );
}
