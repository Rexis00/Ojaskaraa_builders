import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { pageMeta } from "@/lib/meta";
import { written } from "@/lib/photos";
import { PageCta } from "@/components/PageCta";
import { ServicesFlow } from "@/components/ServicesFlow";
import { PageBody, PageIntro } from "@/components/ui/PageIntro";

export const metadata: Metadata = pageMeta({
  title: "Construction & Civil Engineering Services",
  description:
    "Civil engineering, architecture, structural design, construction and interior design services from Ojaskaraa Builders — end-to-end home and commercial building in Bharatpur, Chitwan and Kathmandu, Nepal.",
  path: "/services",
});

export default async function ServicesPage() {
  const services = await prisma.service.findMany({
    where: { published: true, parentId: null },
    orderBy: { order: "asc" },
    include: { children: { where: { published: true }, orderBy: { order: "asc" } } },
  });
  const step = (s: { id: string; title: string; description: string | null; image: string | null; mediaType: string }) => ({
    id: s.id,
    title: s.title,
    description: written(s.description),
    image: s.image,
    mediaType: s.mediaType,
    // One shape for every step keeps the two columns in rhythm.
    ratio: 4 / 3,
  });

  return (
    <>
      <PageBody>
        <PageIntro label="Our Approach" title="The Journey Towards Your Dream Home" size="md" />
        <div className="mt-16 md:mt-28">
          <ServicesFlow services={services.map((s) => ({ ...step(s), children: s.children.map(step) }))} />
        </div>
      </PageBody>
      <PageCta title="Take the first step" body="Tell us about your land, your needs and your budget. We will guide you through the rest." />
    </>
  );
}
