import type { ReactNode } from "react";

/** Contenidor d'una il·lustració decorativa. Es veu sempre sencera: no es dibuixa en fer scroll. */
export function DrawIn({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}
