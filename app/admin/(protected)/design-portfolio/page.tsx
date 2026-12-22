import { prisma } from "@/lib/prisma";
import { PublishToggle } from "@/components/admin/PublishToggle";
import { ReorderButtons } from "@/components/admin/ReorderButtons";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { AddPanel, EmptyState, ItemCard, PageHeader, SectionHeading, Thumb } from "@/components/admin/AdminUI";
import { Button } from "@/components/simple/ui";
import { DesignWorkForm } from "./DesignWorkForm";
import { createDesignWork, deleteDesignWork, toggleDesignWorkPublished, reorderDesignWork } from "./actions";

// The public site (/design/[kind]/[scope]) always groups work into exactly these
// four sections — mirroring that here (instead of one flat list) is what makes the
// admin view legible: what you see maps 1:1 to what a visitor sees.
const SECTIONS = [
  { kind: "interior", scope: "residential", label: "Inside homes", note: "Interior design for houses and flats." },
  { kind: "interior", scope: "commercial", label: "Inside businesses", note: "Interior design for shops, offices, hotels and more." },
  { kind: "exterior", scope: "residential", label: "Outside homes", note: "How houses look from the outside." },
  { kind: "exterior", scope: "commercial", label: "Outside businesses", note: "How business buildings look from the outside." },
] as const;

export default async function DesignPortfolioAdminPage() {
  const works = await prisma.designWork.findMany({
    orderBy: { order: "asc" },
    include: { _count: { select: { images: true } } },
  });

  return (
    <div className="max-w-4xl">
      <PageHeader
        icon="image"
        title="Design Portfolio"
        intro="Your design work, in the same four groups visitors see on the website. Add new work inside the right group."
      />

      <div className="space-y-12">
        {SECTIONS.map((section) => {
          const items = works.filter((w) => w.kind === section.kind && w.scope === section.scope);

          return (
            <section key={`${section.kind}-${section.scope}`}>
              <SectionHeading title={section.label} note={section.note} count={items.length} />

              <AddPanel label={`Add to “${section.label}”`}>
                <DesignWorkForm
                  action={createDesignWork}
                  initial={{ kind: section.kind, scope: section.scope }}
                  lockKindScope
                  submitLabel="Save and add photos"
                />
              </AddPanel>

              <div className="space-y-4">
                {items.map((work, index) => (
                  <ItemCard
                    key={work.id}
                    thumb={<Thumb src={work.featuredImage} />}
                    title={work.title}
                    subtitle={[work.roomType || "No room type", `${work._count.images} photos`].join(" · ")}
                    actions={
                      <>
                        <Button href={`/admin/design-portfolio/${work.id}`} icon="pencil" kind="primary" small>
                          Open
                        </Button>
                        <PublishToggle
                          published={work.published}
                          onToggle={async (next) => {
                            "use server";
                            await toggleDesignWorkPublished(work.id, next);
                          }}
                        />
                        <ReorderButtons
                          canMoveUp={index > 0}
                          canMoveDown={index < items.length - 1}
                          onMoveUp={async () => {
                            "use server";
                            await reorderDesignWork(work.id, "up");
                          }}
                          onMoveDown={async () => {
                            "use server";
                            await reorderDesignWork(work.id, "down");
                          }}
                        />
                        <ConfirmDeleteButton
                          confirmText={`Delete “${work.title}” and all its photos for good? You cannot get it back.`}
                          onDelete={async () => {
                            "use server";
                            await deleteDesignWork(work.id);
                          }}
                        />
                      </>
                    }
                  />
                ))}
                {items.length === 0 && <EmptyState icon="photo">Nothing in this group yet.</EmptyState>}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
