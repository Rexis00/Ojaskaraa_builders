import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { pageMeta } from "@/lib/meta";
import { photosOf, withCoverFirst, written } from "@/lib/photos";
import { WorkDetail } from "@/components/WorkDetail";
import { designItem } from "@/components/wallItems";

const kindTitles: Record<string, string> = { interior: "Interior Design", exterior: "Exterior Design" };
const scopeTitles: Record<string, string> = { residential: "Residential", commercial: "Commercial" };

type Params = { params: Promise<{ kind: string; scope: string; slug: string }> };

// Built ahead of time; refreshed when the admin saves, and hourly for related work.
export const revalidate = 3600;

export async function generateStaticParams() {
  return prisma.designWork.findMany({ where: { published: true }, select: { kind: true, scope: true, slug: true } });
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { kind, scope, slug } = await params;
  if (!kindTitles[kind] || !scopeTitles[scope]) return {};
  const design = await prisma.designWork.findFirst({ where: { slug, kind, scope } });
  if (!design || !design.published) return {};

  return pageMeta({
    title: `${design.title} — ${scopeTitles[scope]} ${kindTitles[kind]}`,
    description: written(design.description) || `${design.title} — ${kindTitles[kind].toLowerCase()} by Ojaskaraa Builders, Nepal.`,
    path: `/design/${kind}/${scope}/${slug}`,
    image: design.featuredImage,
  });
}

export default async function DesignDetailPage({ params }: Params) {
  const { kind, scope, slug } = await params;
  if (!kindTitles[kind] || !scopeTitles[scope]) notFound();

  const designs = await prisma.designWork.findMany({
    where: { published: true, kind },
    orderBy: { order: "asc" },
    include: { images: { orderBy: { order: "asc" } } },
  });
  const at = designs.findIndex((d) => d.slug === slug && d.scope === scope);
  if (at === -1) notFound();
  const design = designs[at];
  const next = [...designs.slice(at + 1), ...designs.slice(0, at)];

  return (
    <WorkDetail
      trail={[
        { href: "/design", label: "Our Design" },
        { href: `/design/${kind}`, label: kindTitles[kind] },
        { href: `/design/${kind}/${scope}`, label: scopeTitles[scope] },
      ]}
      path={`/design/${kind}/${scope}/${slug}`}
      title={design.title}
      label={`${scopeTitles[scope]} ${kindTitles[kind]}`}
      description={written(design.description)}
      photos={withCoverFirst(photosOf(design.featuredImage, design.images), `${kind}/${slug}`)}
      alt={`${design.title}, ${scope} ${kind} design`}
      relatedTitle={kind === "interior" ? "More interiors" : "More exteriors"}
      related={[...next.filter((d) => d.scope === scope), ...next.filter((d) => d.scope !== scope)]
        .slice(0, 3)
        .flatMap((d) => designItem(d, false))}
    />
  );
}
