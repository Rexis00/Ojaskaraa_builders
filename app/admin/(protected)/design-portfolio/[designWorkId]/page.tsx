import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { GalleryManager } from "@/components/admin/GalleryManager";
import { PageHeader } from "@/components/admin/AdminUI";
import { Badge, Card, CardTitle } from "@/components/simple/ui";
import { DesignWorkForm } from "../DesignWorkForm";
import {
  updateDesignWork,
  addDesignWorkImage,
  deleteDesignWorkImage,
  reorderDesignWorkImage,
  setDesignWorkFeaturedImage,
} from "../actions";

const GROUP: Record<string, string> = {
  "interior-residential": "Inside homes",
  "interior-commercial": "Inside businesses",
  "exterior-residential": "Outside homes",
  "exterior-commercial": "Outside businesses",
};

export default async function DesignWorkDetailPage({ params }: { params: Promise<{ designWorkId: string }> }) {
  const { designWorkId } = await params;
  const work = await prisma.designWork.findUnique({
    where: { id: designWorkId },
    include: { images: { orderBy: { order: "asc" } } },
  });

  if (!work) notFound();

  return (
    <div className="max-w-4xl">
      <PageHeader back={{ href: "/admin/design-portfolio", label: "Back to Design Portfolio" }} title={work.title}>
        <div className="flex flex-wrap gap-2">
          <Badge tone="plum" icon="photo">{GROUP[`${work.kind}-${work.scope}`] ?? `${work.kind} · ${work.scope}`}</Badge>
          {work.published ? (
            <Badge tone="green" icon="eye">On website</Badge>
          ) : (
            <Badge tone="grey">Hidden from website</Badge>
          )}
        </div>
      </PageHeader>

      <div className="space-y-6">
        <Card>
          <CardTitle icon="photo" title="Photos" note="Add as many as you like. Use the arrows to change the order." />
          <GalleryManager
            section="design-portfolio"
            accept="image/*"
            items={work.images.map((img) => ({ id: img.id, url: img.url, mediaType: "image" as const, alt: img.alt }))}
            featuredUrl={work.featuredImage}
            onAdd={async (url) => {
              "use server";
              await addDesignWorkImage(work.id, url);
            }}
            onDelete={async (id) => {
              "use server";
              await deleteDesignWorkImage(id);
            }}
            onReorder={async (id, direction) => {
              "use server";
              await reorderDesignWorkImage(id, direction);
            }}
            onSetFeatured={async (item) => {
              "use server";
              await setDesignWorkFeaturedImage(work.id, item.url);
            }}
          />
        </Card>

        <Card>
          <CardTitle icon="pencil" title="Details" note="Name, group, room and the main photo." />
          <DesignWorkForm action={updateDesignWork.bind(null, work.id)} initial={work} submitLabel="Save changes" />
        </Card>
      </div>
    </div>
  );
}
