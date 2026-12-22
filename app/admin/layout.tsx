import type { Metadata } from "next";
import { Bodoni_Moda, Manrope } from "next/font/google";
import "../globals.css";

// Same typefaces as the public website: Manrope for reading, Bodoni for big titles.
const serif = Bodoni_Moda({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-serif",
});

const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Admin — Ojaskaraa Builders",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`} style={{ colorScheme: "light" }}>
      <body className="bg-paper font-sans text-plum-900 antialiased selection:bg-gold-200 selection:text-plum-900">{children}</body>
    </html>
  );
}
