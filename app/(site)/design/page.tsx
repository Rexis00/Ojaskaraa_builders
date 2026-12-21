import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { pageMeta } from "@/lib/meta";
import { PageCta } from "@/components/PageCta";
import { designItem } from "@/components/wallItems";
import { PageBody, PageIntro } from "@/components/ui/PageIntro";
import { PhotoWall } from "@/components/ui/PhotoWall";

export const metadata: Metadata = pageMeta({
  title: "Interior & Exterior Design in Nepal",
  description:
    "Residential and commercial interior and exterior design work by Ojaskaraa Builders — architecture and design services in Bharatpur, Chitwan and Kathmandu, Nepal.",
  path: "/design",
});

const kinds = [
  {
    kind: "interior",
    title: "Interior Design",
    text: "Kitchens, living rooms, bedrooms and offices, planned around how you actually live and work.",
    lead: "living-room",
  },
  {
    kind: "exterior",
    title: "Exterior Design",
    text: "Facades, materials and proportion: the first impression your building makes, every day.",
    lead: "modern-designs",
  },
];

export default async function DesignOverviewPage() {
  const designs = await prisma.designWork.findMany({
    where: { published: true },
    orderBy: { order: "asc" },
    include: { images: { orderBy: { order: "asc" } } },
  });

  const items = kinds.flatMap((k) => {
    const mine = designs.filter((d) => d.kind === k.kind);
    const lead = mine.find((d) => d.slug === k.lead) ?? mine[0];
    return (lead ? designItem(lead) : []).map((i) => ({
      ...i,
      href: `/design/${k.kind}`,
      title: k.title,
      text: k.text,
      alt: `${k.title} by Ojaskaraa Builders`,
      ratio: 1,
    }));
  });

  return (
    <>
      <PageBody>
        <PageIntro
          label="Design That Inspires"
          title="Our Design"
          text="Every space we design, inside and out, for homes and for business."
        />
        <div className="mt-14 md:mt-24">
          <PhotoWall items={items} target={520} maxHeight={522} />
        </div>
      </PageBody>
      <PageCta title="Have a space in mind?" body="Tell us how you want it to feel. We will show you how it could look." />
    </>
  );
}
