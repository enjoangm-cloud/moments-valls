/* eslint-disable @next/next/no-img-element -- les imatges ja estan optimitzades (WebP, srcset) per scripts/process-images.py */
import { preload } from "react-dom";
import { getPhoto, type PhotoSlug } from "@/data/photos";

interface PhotoProps {
  slug: PhotoSlug;
  sizes: string;
  /** Imatge que defineix la primera pantalla (LCP): càrrega immediata, prioritat alta i preload. */
  priority?: boolean;
  /** Visible a la primera pantalla però secundària: càrrega immediata sense prioritat alta. */
  eager?: boolean;
  className?: string;
  alt?: string;
  position?: string;
}

/** Imatge responsive amb dimensions intrínseques (sense salts de maquetació) i enquadrament propi. */
export function Photo({ slug, sizes, priority = false, eager = false, className, alt, position }: PhotoProps) {
  const p = getPhoto(slug);
  if (priority) preload(p.src, { as: "image", imageSrcSet: p.srcSet, imageSizes: sizes, fetchPriority: "high" });
  return (
    <img
      className={className}
      src={p.src}
      srcSet={p.srcSet}
      sizes={sizes}
      width={p.width}
      height={p.height}
      alt={alt ?? p.alt}
      loading={priority || eager ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      style={{ objectPosition: position ?? p.position }}
    />
  );
}

interface FigureProps extends PhotoProps {
  caption?: string;
  figureClassName?: string;
}

export function PhotoFigure({ caption, figureClassName, ...photo }: FigureProps) {
  const text = caption ?? getPhoto(photo.slug).caption;
  return (
    <figure className={figureClassName}>
      <div className="photo">
        <Photo {...photo} />
      </div>
      {text ? <figcaption>{text}</figcaption> : null}
    </figure>
  );
}
