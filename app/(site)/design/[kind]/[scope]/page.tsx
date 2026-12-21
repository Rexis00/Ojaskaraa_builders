import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { pageMeta } from "@/lib/meta";
import { PageCta } from "@/components/PageCta";
import { designItem } from "@/components/wallItems";
import { PageBody, PageIntro } from "@/components/ui/PageIntro";
import { PhotoWall } from "@/components/ui/PhotoWall";

const kindTitles: Record<string, string> = { interior: "Interior Design", exterior: "Exterior Design" };
const scopeTitles: Record<string, string> = { residential: "Residential", commercial: "Commercial" };

type Params = { params: Promise<{ kind: string; scope: string }> };

// Built ahead of time; refreshed when the admin saves, and hourly for related work.
export const revalidate = 3600;

export function generateStaticParams() {
  return Object.keys(kindTitles).flatMap((kind) => Object.keys(scopeTitles).map((scope) => ({ kind, scope })));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { kind, scope } = await params;
  if (!kindTitles[kind] || !scopeTitles[scope]) return {};
  const title = `${scopeTitles[scope]} ${kindTitles[kind]}`;
  return pageMeta({
    title,
    description: `${title} projects by Ojaskaraa Builders in Bharatpur and Kathmandu, Nepal.`,
    path: `/design/${kind}/${scope}`,
  });
}

export default async function DesignScopePage({ params }: Params) {
  const { kind, scope } = await params;
  if (!kindTitles[kind] || !scopeTitles[scope]) notFound();

  const designs = await prisma.designWork.findMany({
    where: { published: true, kind, scope },
    orderBy: { order: "asc" },
    include: { images: { orderBy: { order: "asc" } } },
  });

  return (
    <>
      <PageBody>
        <PageIntro
          label={<Link href={`/design/${kind}`} className="-my-3 py-3 hover:text-gold-200">{kindTitles[kind]}</Link>}
          title={`${scopeTitles[scope]} ${kindTitles[kind]}`}
        />
        <div className="mt-14 md:mt-24">
          <PhotoWall items={designs.flatMap((d) => designItem(d))} />
        </div>
      </PageBody>
      <PageCta title="Have a space in mind?" body="Tell us how you want it to feel. We will show you how it could look." />
    </>
  );
}
