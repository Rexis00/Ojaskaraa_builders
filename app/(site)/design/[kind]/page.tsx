import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { pageMeta } from "@/lib/meta";
import { PageCta } from "@/components/PageCta";
import { designItem } from "@/components/wallItems";
import { PageBody, PageIntro } from "@/components/ui/PageIntro";
import { PhotoWall } from "@/components/ui/PhotoWall";

const kinds: Record<string, { title: string; text: string }> = {
  interior: { title: "Interior Design", text: "Rooms with a purpose and a mood, from the kitchen to the boardroom." },
  exterior: { title: "Exterior Design", text: "Modern, classical or simple: a face for your building that suits you and your street." },
};
const scopes = [
  { slug: "residential", label: "Homes" },
  { slug: "commercial", label: "Commercial Spaces" },
];

// Built ahead of time; refreshed when the admin saves, and hourly for related work.
export const revalidate = 3600;

export function generateStaticParams() {
  return Object.keys(kinds).map((kind) => ({ kind }));
}

export async function generateMetadata({ params }: { params: Promise<{ kind: string }> }): Promise<Metadata> {
  const { kind } = await params;
  const title = kinds[kind]?.title;
  if (!title) return {};
  return pageMeta({
    title,
    description: `${title} portfolio by Ojaskaraa Builders — residential and commercial ${title.toLowerCase()} work in Bharatpur and Kathmandu, Nepal.`,
    path: `/design/${kind}`,
  });
}

export default async function DesignKindPage({ params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  if (!kinds[kind]) notFound();

  const designs = await prisma.designWork.findMany({
    where: { published: true, kind },
    orderBy: { order: "asc" },
    include: { images: { orderBy: { order: "asc" } } },
  });

  return (
    <>
      <PageBody>
        <PageIntro label={<Link href="/design" className="-my-3 py-3 hover:text-gold-200">Our Design</Link>} title={kinds[kind].title} text={kinds[kind].text} />
        {scopes.map((s) => {
          const items = designs.filter((d) => d.scope === s.slug).flatMap((d) => designItem(d));
          if (items.length === 0) return null;
          return (
            <section key={s.slug} className="mt-16 md:mt-28">
              <h2 className="mb-10 border-t border-bone/10 pt-8 font-serif text-3xl text-bone md:mb-14 md:text-4xl">
                <Link href={`/design/${kind}/${s.slug}`} className="transition-colors duration-500 hover:text-gold-200">
                  {s.label}
                </Link>
              </h2>
              <PhotoWall items={items} heading="h3" />
            </section>
          );
        })}
      </PageBody>
      <PageCta title="Have a space in mind?" body="Tell us how you want it to feel. We will show you how it could look." />
    </>
  );
}
