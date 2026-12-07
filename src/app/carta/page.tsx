import type { Metadata } from "next";
import { CartaApp } from "@/components/carta/CartaApp";
import { ca } from "@/content/ca";

export const metadata: Metadata = {
  title: ca.meta.cartaTitle,
  description: ca.meta.cartaDescription,
  alternates: { canonical: "/carta" },
  openGraph: { title: ca.meta.cartaTitle, description: ca.meta.cartaDescription, url: "/carta" },
};

export default function CartaPage() {
  return <CartaApp />;
}
