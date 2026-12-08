import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";
const indexable = process.env.NEXT_PUBLIC_INDEXABLE === "true";

/**
 * Política de contingut (CSP).
 *
 * Les pàgines són estàtiques, i Next.js hi insereix scripts en línia (dades de la pàgina, arrencada).
 * Una CSP amb nonce obligaria a renderitzar cada petició al servidor i perdríem la web estàtica, així que
 * els scripts permeten 'self' i 'unsafe-inline' però res més: ni 'unsafe-eval', ni orígens externs.
 * La resta de directives són estrictes. Quan hi hagi àrea privada amb sessió es pot passar a nonce
 * només per a aquelles rutes (vegeu docs/SEGURETAT.md).
 *
 * Dev: Next necessita 'unsafe-eval' i websockets, per això només s'aplica en producció.
 */
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'", // atributs style="" de React i de Motion
  "img-src 'self' data: blob:",
  "font-src 'self'", // les tipografies són pròpies (fontsource)
  "connect-src 'self'",
  "frame-src https://www.google.com https://maps.google.com", // únic tercer: el mapa
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "manifest-src 'self'",
  "worker-src 'self' blob:",
].join("; ");

/**
 * Per defecte la CSP bloqueja. Amb CSP_REPORT_ONLY=true (variable d'entorn) només informa a la consola:
 * útil per provar canvis nous (una animació, un tercer) sense trencar la web.
 * Verificada en local i a producció, amb la política només informant: 0 violacions a la home i a /carta.
 */
const CSP_REPORT_ONLY = process.env.CSP_REPORT_ONLY === "true";

const securityHeaders = [
  { key: CSP_REPORT_ONLY ? "Content-Security-Policy-Report-Only" : "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=(), browsing-topics=()",
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    const rules = [];
    if (isProd) rules.push({ source: "/:path*", headers: securityHeaders });
    // Imatges i il·lustracions estàtiques: un dia al navegador i fins a una setmana mentre es revaliden.
    // (Els noms no porten hash, per això no és "immutable": si canvies una foto, el canvi arriba en un dia.)
    if (isProd) {
      const staticCache = [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }];
      for (const dir of ["img", "cataleg", "art", "botanica"]) rules.push({ source: `/${dir}/:path*`, headers: staticCache });
    }
    // Fase de demostració: cap cercador ha d'indexar la web fins que el negoci l'autoritzi.
    // Per a la publicació definitiva, posa NEXT_PUBLIC_INDEXABLE=true (vegeu README).
    if (!indexable) rules.push({ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] });
    return rules;
  },
};

export default nextConfig;
