import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { GalleryManager } from "@/components/admin/GalleryManager";
import { PageHeader } from "@/components/admin/AdminUI";
import { Badge, Card, CardTitle } from "@/components/simple/ui";
import { ProjectForm } from "../ProjectForm";
import {
  updateProject,
  addProjectGalleryImage,
  deleteProjectGalleryImage,
  reorderProjectGalleryImage,
  setProjectFeaturedImage,
} from "../actions";

export default async function ProjectDetailAdminPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { images: { orderBy: { order: "asc" } } },
  });

  if (!project) notFound();

  return (
    <div className="max-w-4xl">
      <PageHeader back={{ href: "/admin/projects", label: "Back to Our Projects" }} title={project.title}>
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
            section="projects"
            items={project.images.map((img) => ({ id: img.id, url: img.url, mediaType: img.mediaType as "image" | "video", alt: img.alt }))}
            featuredUrl={project.featuredImage}
            onAdd={async (url, mediaType) => {
              "use server";
              await addProjectGalleryImage(project.id, url, mediaType);
            }}
            onDelete={async (id) => {
              "use server";
              await deleteProjectGalleryImage(id);
            }}
            onReorder={async (id, direction) => {
              "use server";
              await reorderProjectGalleryImage(id, direction);
            }}
            onSetFeatured={async (item) => {
              "use server";
              await setProjectFeaturedImage(project.id, item.url);
            }}
          />
        </Card>

        <Card>
          <CardTitle icon="pencil" title="Details" note="Name, type, place and the main photo." />
          <ProjectForm action={updateProject.bind(null, project.id)} initial={project} submitLabel="Save changes" />
        </Card>
      </div>
    </div>
  );
}
