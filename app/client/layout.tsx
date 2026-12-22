import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Manrope, Mukta } from "next/font/google";
import { getLang } from "@/components/clients/portal/lang";
import "../globals.css";

const serif = Bodoni_Moda({ subsets: ["latin"], axes: ["opsz"], variable: "--font-serif" });
const sans = Manrope({ subsets: ["latin"], variable: "--font-sans" });
// Manrope has no Devanagari letters; Mukta takes over for Nepali, letter by letter.
const deva = Mukta({ subsets: ["devanagari"], weight: ["400", "600", "700"], variable: "--font-deva" });

// Private pages: never in search results, never sent on as a referring address.
export const metadata: Metadata = {
  title: { default: "Your Home | Ojaskaraa Builders", template: "%s | Ojaskaraa Builders" },
  robots: { index: false, follow: false },
  referrer: "no-referrer",
  // It installs on the phone as its own app.
  manifest: "/client.webmanifest",
  appleWebApp: { capable: true, title: "Ojaskaraa", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#faf6ee" };

export default async function ClientRootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang} className={`${serif.variable} ${sans.variable} ${deva.variable} scroll-smooth`}>
      <body
        className="min-h-screen overflow-x-hidden bg-paper text-[17px] leading-relaxed text-plum-900 antialiased sm:text-lg"
        style={{ fontFamily: "var(--font-sans), var(--font-deva), system-ui, sans-serif" }}
      >
        {children}
      </body>
    </html>
  );
}
