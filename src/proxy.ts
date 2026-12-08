import { NextResponse, type NextRequest } from "next/server";

/**
 * Idiomes: el català viu a l'arrel (`/`, `/carta`…) i internament és `/ca/...`; el castellà i l'anglès tenen prefix
 * (`/es`, `/en`). Aquest proxy reescriu les rutes sense prefix a `/ca` (la URL del navegador no canvia) i redirigeix
 * `/ca/...` a la ruta sense prefix per no duplicar pàgines.
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/ca" || pathname.startsWith("/ca/")) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }
  if (/^\/(es|en)(\/|$)/.test(pathname)) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = `/ca${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Tot excepte fitxers amb extensió (imatges, fonts, icones, robots.txt, sitemap.xml) i els interns de Next.
  matcher: ["/((?!_next/|api/|.*\\..*).*)"],
};
