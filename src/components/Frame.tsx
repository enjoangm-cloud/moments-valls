import { Photo } from "@/components/Photo";
import type { PhotoSlug } from "@/data/photos";

interface FrameProps {
  slug: PhotoSlug;
  sizes: string;
  /** Màscara de marca: "tassa" per al menjar, "test" per a les flors. */
  mask?: "tassa" | "test";
  /** Proporció del retall (p. ex. "3 / 4"). */
  ratio: string;
  className?: string;
  priority?: boolean;
  eager?: boolean;
  zoom?: boolean;
  alt?: string;
  caption?: string;
  /** Punt d'enquadrament propi (substitueix el de photos.ts). */
  position?: string;
}

/** Foto amb retall i, opcionalment, màscara de marca. Sempre visible: no hi ha revelats en fer scroll. */
export function Frame({ slug, sizes, mask, ratio, className = "", priority, eager, zoom, alt, caption, position }: FrameProps) {
  const photo = <Photo slug={slug} sizes={sizes} priority={priority} eager={eager} alt={alt} position={position} />;
  return (
    <figure className={`frame ${zoom ? "frame--zoom" : ""} ${className}`.trim()}>
      <div className="frame__media">
        {mask === "test" ? (
          <div className="mask-test" style={{ aspectRatio: ratio }}>
            <div className="mask-test__in">{photo}</div>
          </div>
        ) : (
          <div className={mask === "tassa" ? "mask-tassa" : "mask-none"} style={{ aspectRatio: ratio }}>
            {photo}
          </div>
        )}
      </div>
      {caption ? <figcaption className="frame__caption">{caption}</figcaption> : null}
    </figure>
  );
}
