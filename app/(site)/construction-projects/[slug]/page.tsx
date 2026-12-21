import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { pageMeta } from "@/lib/meta";
import { photosOf, withCoverFirst, written } from "@/lib/photos";
import { WorkDetail } from "@/components/WorkDetail";
import { constructionItem } from "@/components/wallItems";

// Built ahead of time; refreshed when the admin saves, and hourly for related work.
export const revalidate = 3600;

export async function generateStaticParams() {
  return prisma.constructionProject.findMany({ where: { published: true }, select: { slug: true } });
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = await prisma.constructionProject.findUnique({ where: { slug } });
  if (!project || !project.published) return {};

  const place = project.location ? ` in ${project.location}` : "";
  return pageMeta({
    // "Construction" keeps this apart from the finished project's own page.
    title: `${project.title} Construction${project.location ? ` — ${project.location}` : ""}`,
    description: written(project.description) || `${project.title} — a construction project by Ojaskaraa Builders${place}, Nepal.`,
    path: `/construction-projects/${slug}`,
    image: project.featuredImage,
  });
}

export default async function ConstructionDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const all = await prisma.constructionProject.findMany({
    where: { published: true },
    orderBy: { order: "asc" },
    include: { images: { orderBy: { order: "asc" } } },
  });
  const at = all.findIndex((p) => p.slug === slug);
  if (at === -1) notFound();
  const project = all[at];
  const finished = await prisma.project.findFirst({ where: { slug, published: true }, select: { slug: true } });

  return (
    <WorkDetail
      trail={[{ href: "/construction-projects", label: "Construction Projects" }]}
      path={`/construction-projects/${slug}`}
      title={project.title}
      label={[project.categoryLabel, project.location].filter(Boolean).join(" · ")}
      description={written(project.description)}
      photos={withCoverFirst(photosOf(project.featuredImage, project.images), `construction/${slug}`)}
      alt={[project.title, "construction", project.location].filter(Boolean).join(", ")}
      also={finished ? { href: `/projects/${finished.slug}`, label: "See the project" } : undefined}
      relatedTitle="More from our sites"
      related={[...all.slice(at + 1), ...all.slice(0, at)].slice(0, 3).flatMap((p) => constructionItem(p, false))}
    />
  );
}
