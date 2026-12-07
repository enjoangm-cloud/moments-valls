import { Stars } from "@/components/Stars";
import { business } from "@/data/business";
import { reviews } from "@/data/reviews";
import type { Dictionary } from "@/content/ca";

const fmt = (n: number) => String(n).replace(".", ",");

export function Reviews({ t }: { t: Dictionary }) {
  const { rating } = business;
  return (
    <section id="ressenyes" className="section reviews" aria-labelledby="reviews-title">
      <div className="container reviews__grid">
        <div className="reviews__head">
          <h2 id="reviews-title" className="section-title">
            {t.reviews.title}
          </h2>
          <div className="reviews__score">
            <Stars value={rating.value} size={26} />
            <p className="body-lg">{t.reviews.summary(fmt(rating.value), rating.count)}</p>
            <p className="reviews__note">Dada de Google Maps, desembre de 2026.</p>
            <a href={business.maps.placeUrl} target="_blank" rel="noopener noreferrer" className="text-link">
              {t.reviews.link}
            </a>
          </div>
        </div>

        <ul className="quotes">
          {reviews.map((r, i) => (
            <li key={r.author} className={`quote quote--${i + 1}`}>
              <figure>
                <blockquote>
                  <p>{r.text}</p>
                </blockquote>
                <figcaption>
                  <Stars value={r.stars} size={15} />
                  <span className="quote__author">
                    {r.author}
                    <span className="visually-hidden">, {r.stars} estrelles</span>
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
