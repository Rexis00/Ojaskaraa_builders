import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { pageMeta } from "@/lib/meta";
import { written } from "@/lib/photos";
import { PageCta } from "@/components/PageCta";
import { toGalleryProjects } from "@/components/home/galleryPhotos";
import { PageBody, PageIntro } from "@/components/ui/PageIntro";
import { PhotoWall } from "@/components/ui/PhotoWall";

export const metadata: Metadata = pageMeta({
  title: "House Building Projects Portfolio",
  description: "A portfolio of homes and buildings designed and built by Ojaskaraa Builders across Bharatpur, Chitwan, Kathmandu and Nepal.",
  path: "/projects",
});

export default async function ProjectsPage() {
  const projects = await prisma.project.findMany({
    where: { published: true },
    orderBy: { order: "asc" },
    include: { images: { where: { mediaType: "image" }, orderBy: { order: "asc" } } },
  });
  const text = new Map(projects.map((p) => [p.id, written(p.description)]));

  return (
    <>
      <PageBody>
        <PageIntro label="Our Portfolio" title="Projects" text="A look at the homes and buildings we’ve designed and built." />
        <div className="mt-14 md:mt-24">
          <PhotoWall
            items={toGalleryProjects(projects).map((p) => ({
              href: `/projects/${p.slug}`,
              title: p.title,
              meta: [p.category, p.location].filter(Boolean).join(" · "),
              text: text.get(p.id),
              alt: [p.title, p.category, p.location].filter(Boolean).join(", "),
              src: p.photo,
              ratio: p.shape === "portrait" ? 0.78 : 1.38,
              position: p.position,
            }))}
          />
        </div>
      </PageBody>
      <PageCta title="Yours could be next" body="Tell us about your land, your needs and your budget. We will help you take the first step." />
    </>
  );
}
