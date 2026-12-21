import type { Metadata } from "next";

const SITE_NAME = "Ojaskaraa Builders";

/** Cuts at a sentence or word so search results never show half a word. */
function snippet(text: string, max = 158): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const sentence = cut.lastIndexOf(". ");
  return sentence > 80 ? cut.slice(0, sentence + 1) : `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

/** Title, description, canonical address and link-preview card for one page. */
export function pageMeta({
  title,
  description,
  path,
  image,
}: {
  title: string;
  description: string;
  path: string;
  image?: string | null;
}): Metadata {
  const text = snippet(description);
  const social = `${title} | ${SITE_NAME}`;
  const images = [image || "/opengraph-image"];
  return {
    // Search results cut titles at around 60 to 70 characters; a long one goes without the company name.
    title: social.length > 70 ? { absolute: title } : title,
    description: text,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US", url: path, title: social, description: text, images },
    twitter: { card: "summary_large_image", title: social, description: text, images },
  };
}
