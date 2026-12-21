/**
 * The one photo shown per project in the homepage gallery, in display order.
 * `file` is the start of the file name of a photo already in that project's
 * own gallery. A project that isn't listed, or whose listed photo has since
 * been removed in the admin, falls back to its featured photo.
 */
const PICKS: { slug: string; file: string; shape: "landscape" | "portrait"; position?: string }[] = [
  { slug: "serene-boutique-hotel", file: "unnamed-3-", shape: "landscape" },
  { slug: "er-dipendra-sir-home", file: "1-9290669c", shape: "portrait" },
  { slug: "club-de-novo", file: "screenshot-2026-09-16-100901", shape: "landscape" },
  { slug: "devchuli-furniture", file: "screenshot-2026-09-15-222202", shape: "portrait" },
  { slug: "sri-satya-sai-vidhyashram", file: "screenshot-2026-09-15-165554", shape: "landscape", position: "40% 50%" },
  { slug: "ramu-sir-s-home", file: "21-338a8bf1", shape: "portrait" },
  { slug: "global-agro", file: "screenshot-2026-09-15-174325", shape: "landscape" },
  { slug: "the-best-montessori-pre-school", file: "screenshot-2026-09-16-102507", shape: "landscape", position: "35% 50%" },
  { slug: "shishu-gyankunja", file: "screenshot-2026-09-15-170347", shape: "landscape" },
];

export type GalleryProject = {
  id: string;
  title: string;
  slug: string;
  category: string | null;
  location: string | null;
  photo: string;
  shape: "landscape" | "portrait";
  position?: string;
};

export function toGalleryProjects(
  projects: {
    id: string;
    title: string;
    slug: string;
    category: string | null;
    location: string | null;
    featuredImage: string | null;
    images: { url: string }[];
  }[],
): GalleryProject[] {
  const rank = (slug: string) => {
    const i = PICKS.findIndex((p) => p.slug === slug);
    return i === -1 ? PICKS.length : i;
  };

  return [...projects]
    .sort((a, b) => rank(a.slug) - rank(b.slug))
    .flatMap(({ images, featuredImage, ...project }) => {
      const pick = PICKS.find((p) => p.slug === project.slug);
      const urls = [featuredImage, ...images.map((i) => i.url)].filter((u): u is string => Boolean(u));
      const picked = pick && urls.find((u) => u.split("/").pop()!.startsWith(pick.file));
      const photo = picked ?? featuredImage;
      if (!photo) return [];
      return [
        {
          ...project,
          photo,
          shape: picked ? pick!.shape : ("landscape" as const),
          position: picked ? pick!.position : undefined,
        },
      ];
    });
}
