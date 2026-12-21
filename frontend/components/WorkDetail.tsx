import Link from "next/link";
import type { Photo } from "@/lib/photos";
import { PageCta } from "@/components/PageCta";
import { PhotoGallery } from "@/components/PhotoGallery";
import { GoldLabel } from "@/components/ui/GoldLabel";
import { PageBody } from "@/components/ui/PageIntro";
import { PageTitle } from "@/components/ui/PageTitle";
import { PhotoWall, type WallItem } from "@/components/ui/PhotoWall";
import { Reveal } from "@/components/ui/Reveal";

const SITE_URL = "https://www.ojaskaraabuilders.com";

/** The page of a single project, construction project or design. */
export function WorkDetail({
  trail,
  path,
  title,
  label,
  description,
  photos,
  alt,
  also,
  related,
  relatedTitle,
}: {
  /** Pages above this one, outermost first. */
  trail: { href: string; label: string }[];
  path: string;
  title: string;
  label: string;
  description: string | null;
  photos: Photo[];
  alt: string;
  /** The same building's page in another section. */
  also?: { href: string; label: string };
  related: WallItem[];
  relatedTitle: string;
}) {
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ href: "/", label: "Home" }, ...trail, { href: path, label: title }].map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      item: SITE_URL + (c.href === "/" ? "" : c.href),
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs).replace(/</g, "\\u003c") }}
      />
      <PageBody>
        <nav aria-label="Breadcrumb" className="mb-10 md:mb-14">
          <ol className="flex flex-wrap items-center gap-x-3 text-[13px] text-bone/60">
            {trail.map((c, i) => (
              <li key={c.href} className="flex items-center gap-3">
                {i > 0 && <span aria-hidden="true">/</span>}
                <Link href={c.href} className="py-3 transition-colors duration-500 hover:text-gold-200">
                  {i === 0 && <span aria-hidden="true">← </span>}
                  {c.label}
                </Link>
              </li>
            ))}
          </ol>
        </nav>

        <PhotoGallery photos={photos} alt={alt}>
          <Reveal>
            <GoldLabel>{label}</GoldLabel>
          </Reveal>
          <Reveal delay={0.1}>
            <PageTitle text={title} size="md" />
          </Reveal>
          {description && (
            <Reveal delay={0.15}>
              <p className="mt-8 max-w-xl whitespace-pre-line text-base leading-relaxed text-bone/70 sm:text-lg">{description}</p>
            </Reveal>
          )}
          {also && (
            <Reveal delay={0.2}>
              <Link
                href={also.href}
                className="mt-6 inline-block border-b border-bone/30 pb-1.5 pt-3 text-sm text-bone transition-colors duration-500 hover:border-gold-300 hover:text-gold-200"
              >
                {also.label}
              </Link>
            </Reveal>
          )}
        </PhotoGallery>

        {related.length > 0 && (
          <section className="mt-24 border-t border-bone/10 pt-14 md:mt-36 md:pt-20">
            <h2 className="mb-10 font-serif text-3xl text-bone md:mb-14 md:text-4xl">{relatedTitle}</h2>
            <PhotoWall items={related} target={260} heading="h3" />
          </section>
        )}
      </PageBody>
      <PageCta title="Planning something similar?" body="Tell us about your land, your needs and your budget. We will help you take the first step." />
    </>
  );
}
