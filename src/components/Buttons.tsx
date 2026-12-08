import Link from "next/link";
import type { ReactNode } from "react";

interface ButtonProps {
  href: string;
  children: ReactNode;
  variant?: "retol" | "clavell" | "ghost" | "retol-inv";
  external?: boolean;
  icon?: ReactNode;
  className?: string;
  ariaLabel?: string;
}

/** Botó "rètol": pla, amb una repisa sòlida que s'enfonsa en prémer. */
export function ArrowButton({ href, children, variant = "retol", external, icon, className = "", ariaLabel }: ButtonProps) {
  const cls = `btn btn--${variant} ${className}`.trim();
  const content = (
    <>
      {icon}
      <span>{children}</span>
    </>
  );
  if (external || href.startsWith("tel:") || href.startsWith("http")) {
    return (
      <a className={cls} href={href} {...(ariaLabel ? { "aria-label": ariaLabel } : {})} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {content}
      </a>
    );
  }
  return (
    <Link className={cls} href={href} prefetch={false} {...(ariaLabel ? { "aria-label": ariaLabel } : {})}>
      {content}
    </Link>
  );
}
