import type { Metadata, Viewport } from "next";
import { Moul, Moulpali, Kantumruy_Pro, Cormorant_Garamond, Pinyon_Script } from "next/font/google";
import "./globals.css";

const moul = Moul({ subsets: ["khmer", "latin"], weight: "400", variable: "--font-moul", display: "swap" });
const moulpali = Moulpali({ subsets: ["khmer", "latin"], weight: "400", variable: "--font-moulpali", display: "swap" });
const kantumruy = Kantumruy_Pro({ subsets: ["khmer", "latin"], variable: "--font-kantumruy", display: "swap" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["300", "400", "500", "600"], style: ["normal", "italic"], variable: "--font-cormorant", display: "swap" });
const pinyon = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--font-pinyon", display: "swap" });

export const metadata: Metadata = { title: "Wedding Invitation" };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#1a150e" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="km" className={`${moul.variable} ${moulpali.variable} ${kantumruy.variable} ${cormorant.variable} ${pinyon.variable}`}>
      <body>{children}</body>
    </html>
  );
}
