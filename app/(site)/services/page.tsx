import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { GoldLabel } from "@/components/ui/GoldLabel";
import { Reveal } from "@/components/ui/Reveal";
import { AmbientGlow } from "@/components/ui/AmbientGlow";
import { ServicesFlow } from "@/components/ServicesFlow";
import { PageTitle } from "@/components/ui/PageTitle";

export const metadata: Metadata = {
  title: "Construction & Civil Engineering Services",
  description:
    "Civil engineering, architecture, structural design, construction and interior design services from Ojaskaraa Builders — end-to-end home and commercial building in Bharatpur, Chitwan and Kathmandu, Nepal.",
  alternates: { canonical: "/services" },
};

export default async function ServicesPage() {
  const services = await prisma.service.findMany({
    where: { published: true, parentId: null },
    orderBy: { order: "asc" },
    include: { children: { orderBy: { order: "asc" } } },
  });

  return (
    <div className="relative overflow-hidden bg-ink-950 pt-32 pb-28">
      <AmbientGlow />
      <div className="relative mx-auto max-w-4xl px-6 text-center md:px-10">
        <Reveal>
          <GoldLabel>Our Approach</GoldLabel>
          <PageTitle text="The Journey Towards Your Dream Home" size="md" align="center" />
        </Reveal>
      </div>

      <div className="relative mx-auto mt-28 max-w-5xl px-6 md:px-10">
        <ServicesFlow
          services={services.map((s) => ({
            id: s.id,
            title: s.title,
            description: s.description,
            image: s.image,
            mediaType: s.mediaType,
            children: s.children.map((c) => ({
              id: c.id,
              title: c.title,
              description: c.description,
              image: c.image,
              mediaType: c.mediaType,
            })),
          }))}
        />
      </div>
    </div>
  );
}
