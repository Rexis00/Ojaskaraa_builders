import { photosOf, withCoverFirst, written } from "@/lib/photos";
import type { WallItem } from "@/components/ui/PhotoWall";

type Images = { url: string; mediaType?: string | null }[];

/** A construction project as a framed card; none if it has no photo yet. */
export function constructionItem(
  p: {
    slug: string;
    title: string;
    categoryLabel: string | null;
    location: string | null;
    description: string | null;
    featuredImage: string | null;
    images: Images;
  },
  withText = true,
): WallItem[] {
  const [cover] = withCoverFirst(photosOf(p.featuredImage, p.images), `construction/${p.slug}`).filter((i) => i.type === "image");
  if (!cover) return [];
  return [
    {
      href: `/construction-projects/${p.slug}`,
      title: p.title,
      meta: [p.categoryLabel, p.location].filter(Boolean).join(" · "),
      text: withText ? written(p.description) : null,
      alt: [p.title, `${p.categoryLabel ?? "building"} construction`, p.location].filter(Boolean).join(", "),
      src: cover.url,
      ratio: cover.ratio,
      position: cover.position,
    },
  ];
}

/** A design as a framed card; none if it has no photo yet. */
export function designItem(
  d: {
    slug: string;
    kind: string;
    scope: string;
    title: string;
    description: string | null;
    featuredImage: string | null;
    images: Images;
  },
  withText = true,
): WallItem[] {
  const [cover] = withCoverFirst(photosOf(d.featuredImage, d.images), `${d.kind}/${d.slug}`);
  if (!cover) return [];
  return [
    {
      href: `/design/${d.kind}/${d.scope}/${d.slug}`,
      title: d.title,
      text: withText ? written(d.description) : null,
      alt: `${d.title}, ${d.scope} ${d.kind} design`,
      src: cover.url,
      ratio: cover.ratio,
      position: cover.position,
    },
  ];
}
