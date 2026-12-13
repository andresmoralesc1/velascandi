import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Velas Candi Tentación — Velas Artesanales en Cera de Soya · Cali",
  description:
    "Taller artesanal en Granada, Cali. Velas vertidas a mano en cera 100% soya vegetal, esculturas de mascotas, ramos florales y aromas botánicos puros.",
  openGraph: {
    title: "Velas Candi Tentación — Velas Artesanales en Cera de Soya",
    description:
      "Luz limpia, aromas botánicos y velas escultóricas vertidas a mano en Santiago de Cali con cera 100% soya vegetal.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      className={cn(
        "dark",
        plusJakarta.variable,
        cormorant.variable,
        jetbrainsMono.variable
      )}
    >
      <body className="min-h-screen bg-[#0B0807] font-sans text-[#F4EFE6] antialiased selection:bg-amber-500/30 selection:text-amber-100">
        {children}
      </body>
    </html>
  );
}
