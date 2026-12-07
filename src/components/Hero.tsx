import Link from "next/link";
import BlurText from "@/components/react-bits/BlurText/BlurText";
import { Photo } from "@/components/Photo";
import { Stars } from "@/components/Stars";
import { business } from "@/data/business";
import type { Dictionary } from "@/content/ca";

const fmt = (n: number) => String(n).replace(".", ",");

export function Hero({ t }: { t: Dictionary }) {
  const { rating } = business;
  return (
    <section id="inici" className="hero" aria-labelledby="hero-title">
      <div className="container hero__grid">
        <div className="hero__text">
          <h1 id="hero-title" className="display hero__title" data-blur>
            <BlurText text={t.hero.title} trigger="load" delay={90} stepDuration={0.32} blur={8} distance={22} direction="bottom" />
          </h1>
          <p className="lead">{t.hero.lead}</p>
          <div className="actions">
            <Link href="/carta" className="btn btn--primary">
              {t.hero.primary}
            </Link>
            <Link href="#floristeria" className="btn btn--secondary">
              {t.hero.secondary}
            </Link>
          </div>
          <Link href="#ressenyes" className="rating-line">
            <Stars value={rating.value} />
            <span>{t.hero.ratingText(fmt(rating.value), rating.count)}</span>
          </Link>
        </div>

        <div className="hero__media">
          <div className="hero__main photo">
            <Photo slug="facana" priority sizes="(min-width: 960px) 40vw, 92vw" />
          </div>
          <div className="hero__inset hero__inset--cafe photo">
            <Photo slug="cafe-galeta" alt="" sizes="(min-width: 960px) 13vw, 28vw" />
          </div>
          <div className="hero__inset hero__inset--roses photo">
            <Photo slug="roses" alt="" sizes="(min-width: 960px) 13vw, 28vw" />
          </div>
        </div>
      </div>
    </section>
  );
}
