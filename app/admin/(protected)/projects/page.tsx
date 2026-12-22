import { prisma } from "@/lib/prisma";
import { PublishToggle } from "@/components/admin/PublishToggle";
import { ReorderButtons } from "@/components/admin/ReorderButtons";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { AddPanel, EmptyState, ItemCard, PageHeader, Thumb } from "@/components/admin/AdminUI";
import { Button } from "@/components/simple/ui";
import { ProjectForm } from "./ProjectForm";
import { createProject, deleteProject, toggleProjectPublished, reorderProject } from "./actions";

export default async function ProjectsAdminPage() {
  const projects = await prisma.project.findMany({
    orderBy: { order: "asc" },
    include: { _count: { select: { images: true } } },
  });

  return (
    <div className="max-w-4xl">
      <PageHeader
        icon="grid"
        title="Our Projects"
        intro="Buildings you have built. Each one has a main photo, a few details and a gallery of photos and videos."
      />

      <AddPanel label="Add a new project" note="Fill in the name and main photo. You can add more photos on the next page.">
        <ProjectForm action={createProject} submitLabel="Save and add photos" />
      </AddPanel>

      <div className="space-y-4">
        {projects.map((project, index) => (
          <ItemCard
            key={project.id}
            thumb={<Thumb src={project.featuredImage} />}
            title={project.title}
            subtitle={[project.category || "No type yet", project.location || "No place yet", `${project._count.images} photos`].join(" · ")}
            actions={
              <>
                <Button href={`/admin/projects/${project.id}`} icon="pencil" kind="primary" small>
                  Open
                </Button>
                <PublishToggle
                  published={project.published}
                  onToggle={async (next) => {
                    "use server";
                    await toggleProjectPublished(project.id, next);
                  }}
                />
                <ReorderButtons
                  canMoveUp={index > 0}
                  canMoveDown={index < projects.length - 1}
                  onMoveUp={async () => {
                    "use server";
                    await reorderProject(project.id, "up");
                  }}
                  onMoveDown={async () => {
                    "use server";
                    await reorderProject(project.id, "down");
                  }}
                />
                <ConfirmDeleteButton
                  confirmText={`Delete “${project.title}” and all its photos for good? You cannot get it back.`}
                  onDelete={async () => {
                    "use server";
                    await deleteProject(project.id);
                  }}
                />
              </>
            }
          />
        ))}
        {projects.length === 0 && <EmptyState icon="photo">No projects yet. Press “Add a new project” above to add your first one.</EmptyState>}
      </div>
    </div>
  );
}
