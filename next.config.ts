import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    // Fase de demostració: cap cercador ha d'indexar la web fins que el negoci l'autoritzi.
    // Per a la publicació definitiva, posa NEXT_PUBLIC_INDEXABLE=true (vegeu README).
    if (process.env.NEXT_PUBLIC_INDEXABLE === "true") return [];
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};

export default nextConfig;
