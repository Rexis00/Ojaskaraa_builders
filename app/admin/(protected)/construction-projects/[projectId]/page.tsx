import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { GalleryManager } from "@/components/admin/GalleryManager";
import { PageHeader } from "@/components/admin/AdminUI";
import { Badge, Card, CardTitle } from "@/components/simple/ui";
import { ConstructionProjectForm } from "../ConstructionProjectForm";
import {
  updateConstructionProject,
  addProjectImage,
  deleteProjectImage,
  reorderProjectImage,
  setProjectFeaturedImage,
} from "../actions";

export default async function ConstructionProjectDetailPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const project = await prisma.constructionProject.findUnique({
    where: { id: projectId },
    include: { images: { orderBy: { order: "asc" } } },
  });

  if (!project) notFound();

  return (
    <div className="max-w-4xl">
      <PageHeader back={{ href: "/admin/construction-projects", label: "Back to Construction Projects" }} title={project.title}>
        {project.published ? (
          <Badge tone="green" icon="eye">On website</Badge>
        ) : (
          <Badge tone="grey">Hidden from website</Badge>
        )}
      </PageHeader>

      <div className="space-y-6">
        <Card>
          <CardTitle icon="photo" title="Photos and videos" note="Add as many as you like. Use the arrows to change the order." />
          <GalleryManager
            section="construction-projects"
            items={project.images.map((img) => ({ id: img.id, url: img.url, mediaType: img.mediaType as "image" | "video", alt: img.alt }))}
            featuredUrl={project.featuredImage}
            onAdd={async (url, mediaType) => {
              "use server";
              await addProjectImage(project.id, url, mediaType);
            }}
            onDelete={async (id) => {
              "use server";
              await deleteProjectImage(id);
            }}
            onReorder={async (id, direction) => {
              "use server";
              await reorderProjectImage(id, direction);
            }}
            onSetFeatured={async (item) => {
              "use server";
              await setProjectFeaturedImage(project.id, item.url);
            }}
          />
        </Card>

        <Card>
          <CardTitle icon="pencil" title="Details" note="Name, type, place and the main photo." />
          <ConstructionProjectForm action={updateConstructionProject.bind(null, project.id)} initial={project} submitLabel="Save changes" />
        </Card>
      </div>
    </div>
  );
}
