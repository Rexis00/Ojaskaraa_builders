import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { pageMeta } from "@/lib/meta";
import { PageCta } from "@/components/PageCta";
import { constructionItem } from "@/components/wallItems";
import { PageBody, PageIntro } from "@/components/ui/PageIntro";
import { PhotoWall } from "@/components/ui/PhotoWall";

export const metadata: Metadata = pageMeta({
  title: "Construction Projects in Chitwan & Kathmandu",
  description:
    "Completed and ongoing construction projects by Ojaskaraa Builders — houses, commercial buildings and civil engineering work across Bharatpur, Chitwan and Kathmandu, Nepal.",
  path: "/construction-projects",
});

export default async function ConstructionProjectsPage() {
  const projects = await prisma.constructionProject.findMany({
    where: { published: true },
    orderBy: { order: "asc" },
    include: { images: { where: { mediaType: "image" }, orderBy: { order: "asc" } } },
  });

  return (
    <>
      <PageBody>
        <PageIntro
          label="From the Site"
          title="Construction Projects"
          text="Real sites in real places, photographed from the ground as they were built."
        />
        <div className="mt-14 md:mt-24">
          <PhotoWall items={projects.flatMap((p) => constructionItem(p))} />
        </div>
      </PageBody>
      <PageCta title="Ready to build?" body="Tell us about your land, your needs and your budget. We will help you take the first step." />
    </>
  );
}
