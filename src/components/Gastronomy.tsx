import Link from "next/link";
import { PhotoFigure } from "@/components/Photo";
import { Reveal } from "@/components/Reveal";
import { carta, findItem, formatPrice } from "@/data/carta";
import type { PhotoSlug } from "@/data/photos";
import type { Dictionary } from "@/content/ca";

const columns: { slug: PhotoSlug; sizes: string }[][] = [
  [
    { slug: "cava-torradetes", sizes: "(min-width: 960px) 28vw, 72vw" },
    { slug: "taronja-fruits-secs", sizes: "(min-width: 960px) 28vw, 72vw" },
    { slug: "escalivada-anxoves", sizes: "(min-width: 960px) 28vw, 72vw" },
  ],
  [
    { slug: "anxoves-vermut", sizes: "(min-width: 960px) 28vw, 72vw" },
    { slug: "esmorzar", sizes: "(min-width: 960px) 28vw, 72vw" },
  ],
  [
    { slug: "patates-braves-aperol", sizes: "(min-width: 960px) 28vw, 72vw" },
    { slug: "pota-de-pop", sizes: "(min-width: 960px) 28vw, 72vw" },
  ],
];

const sampleIds = ["cafe", "vermut-classic", "patates-braves", "volca", "pota-de-pop", "aperol-spritz"];

export function Gastronomy({ t }: { t: Dictionary }) {
  const sample = sampleIds.map((id) => findItem(id)).filter((x): x is NonNullable<ReturnType<typeof findItem>> => Boolean(x));

  return (
    <section id="gastronomia" className="section gastro" aria-labelledby="gastro-title">
      <div className="container">
        <div className="gastro__head">
          <h2 id="gastro-title" className="section-title">
            {t.gastro.title}
          </h2>
          <div className="gastro__head-side">
            <p className="body-lg">{t.gastro.lead}</p>
            <Link href="/carta" className="btn btn--secondary">
              {t.gastro.cta}
            </Link>
          </div>
        </div>

        <div className="collage">
          {columns.map((col, ci) => (
            <div key={ci} className={`collage__col collage__col--${ci + 1}`}>
              {col.map((p) => (
                <Reveal key={p.slug} className="collage__item">
                  <PhotoFigure slug={p.slug} sizes={p.sizes} />
                </Reveal>
              ))}
            </div>
          ))}
        </div>

        <div className="peek">
          <div className="peek__intro">
            <h3 className="peek__title">{t.gastro.peek.title}</h3>
            <p>{t.gastro.peek.body}</p>
            <Link href="/carta" className="btn btn--primary">
              {t.gastro.peek.cta}
            </Link>
          </div>

          <div className="peek__sample">
            <h4 className="peek__label">{t.gastro.peek.sampleTitle}</h4>
            <ul className="peek__rows">
              {sample.map(({ item, category }) => (
                <li key={item.id}>
                  <Link href={`/carta#${category.id}`} className="peek__row">
                    <span className="peek__name">{item.name}</span>
                    <span className="peek__cat">{category.name}</span>
                    <span className="peek__price num">{item.price !== undefined ? formatPrice(item.price) : ""}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="peek__cats">
            <h4 className="peek__label">{t.gastro.peek.categoriesTitle}</h4>
            <ul className="chips">
              {carta.categories.map((c) => (
                <li key={c.id}>
                  <Link href={`/carta#${c.id}`} className="chip">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
