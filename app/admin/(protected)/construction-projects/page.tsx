import { prisma } from "@/lib/prisma";
import { PublishToggle } from "@/components/admin/PublishToggle";
import { ReorderButtons } from "@/components/admin/ReorderButtons";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { AddPanel, EmptyState, ItemCard, PageHeader, Thumb } from "@/components/admin/AdminUI";
import { Button } from "@/components/simple/ui";
import { ConstructionProjectForm } from "./ConstructionProjectForm";
import { createConstructionProject, deleteConstructionProject, toggleConstructionProjectPublished, reorderConstructionProject } from "./actions";

export default async function ConstructionProjectsAdminPage() {
  const projects = await prisma.constructionProject.findMany({
    orderBy: { order: "asc" },
    include: { _count: { select: { images: true } } },
  });

  return (
    <div className="max-w-4xl">
      <PageHeader
        icon="building"
        title="Construction Projects"
        intro="Building sites you are working on or have finished, with photos and videos from the site."
      />

      <AddPanel label="Add a new site" note="Fill in the name and main photo. You can add more photos on the next page.">
        <ConstructionProjectForm action={createConstructionProject} submitLabel="Save and add photos" />
      </AddPanel>

      <div className="space-y-4">
        {projects.map((project, index) => (
          <ItemCard
            key={project.id}
            thumb={<Thumb src={project.featuredImage} />}
            title={project.title}
            subtitle={[project.categoryLabel, project.location || "No place yet", `${project._count.images} photos`].filter(Boolean).join(" · ")}
            actions={
              <>
                <Button href={`/admin/construction-projects/${project.id}`} icon="pencil" kind="primary" small>
                  Open
                </Button>
                <PublishToggle
                  published={project.published}
                  onToggle={async (next) => {
                    "use server";
                    await toggleConstructionProjectPublished(project.id, next);
                  }}
                />
                <ReorderButtons
                  canMoveUp={index > 0}
                  canMoveDown={index < projects.length - 1}
                  onMoveUp={async () => {
                    "use server";
                    await reorderConstructionProject(project.id, "up");
                  }}
                  onMoveDown={async () => {
                    "use server";
                    await reorderConstructionProject(project.id, "down");
                  }}
                />
                <ConfirmDeleteButton
                  confirmText={`Delete “${project.title}” and all its photos for good? You cannot get it back.`}
                  onDelete={async () => {
                    "use server";
                    await deleteConstructionProject(project.id);
                  }}
                />
              </>
            }
          />
        ))}
        {projects.length === 0 && <EmptyState icon="photo">No sites yet. Press “Add a new site” above to add your first one.</EmptyState>}
      </div>
    </div>
  );
}
