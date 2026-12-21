import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { pageMeta } from "@/lib/meta";
import { photosOf, written } from "@/lib/photos";
import { WorkDetail } from "@/components/WorkDetail";
import { toGalleryProjects } from "@/components/home/galleryPhotos";

// Built ahead of time; refreshed when the admin saves, and hourly for related work.
export const revalidate = 3600;

export async function generateStaticParams() {
  return prisma.project.findMany({ where: { published: true }, select: { slug: true } });
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = await prisma.project.findUnique({ where: { slug } });
  if (!project || !project.published) return {};

  return pageMeta({
    title: project.location ? `${project.title} — ${project.location}` : project.title,
    description:
      written(project.description) ||
      `${project.title} — a project by Ojaskaraa Builders${project.location ? ` in ${project.location}` : ""}, Nepal.`,
    path: `/projects/${slug}`,
    image: project.featuredImage,
  });
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const all = await prisma.project.findMany({
    where: { published: true },
    orderBy: { order: "asc" },
    include: { images: { orderBy: { order: "asc" } } },
  });
  const at = all.findIndex((p) => p.slug === slug);
  if (at === -1) notFound();
  const project = all[at];
  const site = await prisma.constructionProject.findFirst({ where: { slug, published: true }, select: { slug: true } });

  // Lead with the same photo that represents the project elsewhere on the site.
  const [cover] = toGalleryProjects([project]);
  const photos = photosOf(project.featuredImage, project.images);
  const lead = photos.find((p) => p.url === cover?.photo);

  // The next projects in line, same kind of building first.
  const next = [...all.slice(at + 1), ...all.slice(0, at)];
  const related = [...next.filter((p) => p.category === project.category), ...next.filter((p) => p.category !== project.category)]
    .slice(0, 3)
    .flatMap((p) => toGalleryProjects([p]));

  return (
    <WorkDetail
      trail={[{ href: "/projects", label: "Projects" }]}
      path={`/projects/${slug}`}
      title={project.title}
      label={[project.category, project.location].filter(Boolean).join(" · ")}
      description={written(project.description)}
      photos={lead ? [{ ...lead, position: cover.position }, ...photos.filter((p) => p !== lead)] : photos}
      alt={[project.title, project.category, project.location].filter(Boolean).join(", ")}
      also={site ? { href: `/construction-projects/${site.slug}`, label: "See how it was built" } : undefined}
      relatedTitle="More projects"
      related={related.map((p) => ({
        href: `/projects/${p.slug}`,
        title: p.title,
        meta: [p.category, p.location].filter(Boolean).join(" · "),
        alt: [p.title, p.category, p.location].filter(Boolean).join(", "),
        src: p.photo,
        ratio: p.shape === "portrait" ? 0.78 : 1.38,
        position: p.position,
      }))}
    />
  );
}
