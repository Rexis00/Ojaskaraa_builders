import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, IBM_Plex_Mono, Manrope } from "next/font/google";
import "../globals.css";

const serif = Bodoni_Moda({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--font-serif" });
const sans = Manrope({ subsets: ["latin"], variable: "--font-sans" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono" });

// Private pages: never in search results, never sent on as a referring address.
export const metadata: Metadata = {
  title: { default: "Your Home | Ojaskaraa Builders", template: "%s | Ojaskaraa Builders" },
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export const viewport: Viewport = { themeColor: "#120b1d" };

export default function ClientRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${mono.variable} scroll-smooth`}>
      <body className="min-h-screen bg-ink-950 font-sans text-bone antialiased">{children}</body>
    </html>
  );
}
