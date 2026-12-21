import sizes from "./photoSizes.json";

const known = sizes as unknown as Record<string, [width: number, height: number, hash: string]>;

export type Photo = {
  url: string;
  type: "image" | "video";
  /** Shape of the frame's opening, width / height. */
  ratio: number;
  /** CSS object-position, for photos whose subject is off-centre. */
  position?: string;
};

// Openings stay between a tall portrait and a wide landscape, so no photo ends
// up as a sliver; anything beyond is trimmed slightly at the edges.
const clamp = (r: number) => Math.min(1.75, Math.max(0.74, r));

export function photoOf(url: string, type: "image" | "video" = "image"): Photo {
  const size = known[url];
  return { url, type, ratio: size ? clamp(size[0] / size[1]) : type === "video" ? 16 / 9 : 4 / 3 };
}

/** A record's featured photo and gallery as one list, without duplicates. */
export function photosOf(
  featured: string | null,
  images: { url: string; mediaType?: string | null }[],
): Photo[] {
  const seen = new Set<string>();
  return [...(featured ? [{ url: featured }] : []), ...images].flatMap((i: { url: string; mediaType?: string | null }) => {
    const key = known[i.url]?.[2] ?? i.url;
    if (seen.has(key)) return [];
    seen.add(key);
    return [photoOf(i.url, i.mediaType === "video" ? "video" : "image")];
  });
}

/**
 * The photo that represents each construction project and design, where the
 * uploaded featured photo is a small or half-finished one. `file` is the start
 * of a file name in that record's own gallery; anything not listed, or since
 * removed in the admin, falls back to the featured photo.
 */
const COVERS: Record<string, { file: string; ratio?: number; position?: string }> = {
  "construction/club-de-novo": { file: "screenshot-2026-09-15-175454" },
  "construction/narayani-copy-udhyog": { file: "screenshot-2026-09-15-171110" },
  "construction/devchuli-furniture": { file: "screenshot-2026-09-15-174153" },
  "construction/global-agro": { file: "screenshot-2026-09-15-174325" },
  "interior/living-room": { file: "screenshot-2026-09-16-140400" },
  "interior/kitchen": { file: "screenshot-2026-09-16-142739" },
  "interior/bedroom": { file: "screenshot-2026-09-16-142143", ratio: 1.5, position: "60% 50%" },
  "interior/office": { file: "screenshot-2026-09-16-135529" },
  "exterior/modern-designs": { file: "screenshot-2026-09-16-140137" },
  "exterior/classical-designs": { file: "screenshot-2026-09-16-140300", ratio: 1.35, position: "50% 15%" },
  "exterior/simple-designs": { file: "screenshot-2026-09-16-140153" },
};

/** Moves the photo that best represents the record to the front of its list. */
export function withCoverFirst(photos: Photo[], key: string): Photo[] {
  const pick = COVERS[key];
  const cover = pick && photos.find((p) => p.url.split("/").pop()!.startsWith(pick.file));
  if (!cover) return photos;
  return [
    { ...cover, ratio: pick.ratio ?? cover.ratio, position: pick.position },
    ...photos.filter((p) => p !== cover),
  ];
}

/** Text an editor hasn't written yet is never shown to visitors or search engines. */
export function written(text: string | null | undefined): string | null {
  const t = text?.trim();
  return t && !t.includes("[FILL") ? t : null;
}
