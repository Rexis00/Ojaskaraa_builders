import Link from "next/link";
import { LionMark } from "./LionMark";
import { SocialIconRow } from "./SocialIcons";
import { GoldWordmark } from "./ui/GoldWordmark";
import { telHref } from "@/lib/phone";

const columns = [
  {
    title: "Explore",
    links: [
      { label: "Our Projects", href: "/projects" },
      { label: "Our Design", href: "/design" },
      { label: "Our Services", href: "/services" },
      { label: "Construction Projects", href: "/construction-projects" },
      { label: "Cost Estimator", href: "/cost-estimator" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Our Team", href: "/team" },
      { label: "Testimonials", href: "/testimonials" },
      { label: "FAQ", href: "/faq" },
      { label: "Contact", href: "/contact" },
      { label: "Client Login", href: "/client/login" },
    ],
  },
];

export function Footer({
  phone,
  phoneSecondary,
  email,
  locationPrimaryName,
  locationPrimaryLabel,
  locationSecondaryName,
  locationSecondaryLabel,
  instagramUrl,
  facebookUrl,
  tiktokUrl,
  whatsappUrl,
}: {
  phone?: string | null;
  phoneSecondary?: string | null;
  email?: string | null;
  locationPrimaryName?: string | null;
  locationPrimaryLabel?: string | null;
  locationSecondaryName?: string | null;
  locationSecondaryLabel?: string | null;
  instagramUrl?: string | null;
  facebookUrl?: string | null;
  tiktokUrl?: string | null;
  whatsappUrl?: string | null;
}) {
  return (
    <footer className="relative overflow-hidden border-t border-bone/10 bg-ink-950 pt-20 pb-10">

      <div className="relative mx-auto max-w-[1200px] px-5 md:px-10">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4 lg:gap-12">
          <div className="col-span-2 flex flex-col gap-4 lg:col-span-1">
            <LionMark size={52} />
            <GoldWordmark className="h-auto w-full max-w-[260px] self-start" fontSize={64} />
            <p className="text-sm text-bone/65 max-w-xs">
              Your dream home, our expertise — from concept to completion.
            </p>
          </div>

          {columns.map((col) => (
            <div key={col.title} className="flex flex-col">
              <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.25em] text-gold-300">{col.title}</p>
              {col.links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="group relative w-fit py-2 text-sm text-bone/70 transition-colors hover:text-gold-200 lg:py-1.5"
                >
                  {l.label}
                  <span className="absolute bottom-1.5 left-0 h-px w-full lg:bottom-1 origin-left scale-x-0 bg-gold-300 transition-transform duration-500 ease-expo group-hover:scale-x-100" />
                </Link>
              ))}
            </div>
          ))}

          <div className="col-span-2 flex flex-col gap-2 lg:col-span-1">
            <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.25em] text-gold-300">Contact</p>
            {[phone, phoneSecondary].map(
              (p) =>
                p && (
                  <a key={p} href={telHref(p)} className="-my-1 w-fit py-1.5 text-sm text-bone/70 transition-colors hover:text-gold-200">
                    {p}
                  </a>
                ),
            )}
            {email && (
              <a href={`mailto:${email}`} className="-my-1 w-fit break-all py-1.5 text-sm text-bone/70 transition-colors hover:text-gold-200">
                {email}
              </a>
            )}
            <div className="mt-1 flex flex-col gap-1 text-sm text-bone/70">
              <p>
                {locationPrimaryName}
                {locationPrimaryLabel && <span className="text-bone/65"> — {locationPrimaryLabel}</span>}
              </p>
              {locationSecondaryName && (
                <p>
                  {locationSecondaryName}
                  {locationSecondaryLabel && <span className="text-bone/65"> — {locationSecondaryLabel}</span>}
                </p>
              )}
            </div>
            <div className="mt-2">
              <SocialIconRow
                instagramUrl={instagramUrl}
                facebookUrl={facebookUrl}
                tiktokUrl={tiktokUrl}
                whatsappUrl={whatsappUrl}
                size="sm"
              />
            </div>
          </div>
        </div>

        <div className="my-10 h-px bg-bone/10" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center text-xs sm:pr-16 text-bone/65 tracking-wide">
          <p>© {new Date().getFullYear()} Ojaskaraa Builders. All rights reserved.</p>
          <p className="font-mono uppercase tracking-[0.3em]">Precision. Strength. Craftsmanship.</p>
        </div>
      </div>
    </footer>
  );
}
