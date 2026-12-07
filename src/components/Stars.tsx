import { useId } from "react";

const STAR = "M12 2.5l2.94 6.1 6.56.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6-4.8-4.6 6.56-.9L12 2.5z";

/** Estrelles de valoració amb emplenat parcial (p. ex. 4,4 de 5). Decoratives: el text ho diu en paraules. */
export function Stars({ value = 5, size = 18 }: { value?: number; size?: number }) {
  const id = useId();
  return (
    <span className="stars" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => {
        const fill = Math.max(0, Math.min(1, value - i));
        const clip = `${id}-${i}`;
        return (
          <svg key={i} width={size} height={size} viewBox="0 0 24 24" focusable="false">
            <defs>
              <clipPath id={clip}>
                <rect x="0" y="0" width={24 * fill} height="24" />
              </clipPath>
            </defs>
            <path d={STAR} className="stars__bg" />
            <path d={STAR} className="stars__fg" clipPath={`url(#${clip})`} />
          </svg>
        );
      })}
    </span>
  );
}
