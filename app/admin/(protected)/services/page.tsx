import { prisma } from "@/lib/prisma";
import { PublishToggle } from "@/components/admin/PublishToggle";
import { ReorderButtons } from "@/components/admin/ReorderButtons";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { AddPanel, EditPanel, EmptyState, ItemCard, PageHeader, Thumb } from "@/components/admin/AdminUI";
import { ServiceForm } from "./ServiceForm";
import { createService, updateService, deleteService, toggleServicePublished, reorderService } from "./actions";

export default async function ServicesAdminPage() {
  const topLevel = await prisma.service.findMany({
    where: { parentId: null },
    orderBy: { order: "asc" },
    include: { children: { orderBy: { order: "asc" } } },
  });

  return (
    <div className="max-w-4xl">
      <PageHeader
        icon="tools"
        title="Services"
        intro="The work you offer. A service can have smaller steps inside it, shown under it on the website."
      />

      <AddPanel label="Add a service or step" note="To add a step inside a service, choose that service in “Goes under”.">
        <ServiceForm action={createService} submitLabel="Add service" parentOptions={topLevel.map((s) => ({ id: s.id, title: s.title }))} />
      </AddPanel>

      <div className="space-y-5">
        {topLevel.map((service, index) => (
          <ItemCard
            key={service.id}
            thumb={<Thumb src={service.image} video={service.mediaType === "video"} />}
            title={service.title}
            subtitle={
              service.children.length > 0
                ? `${service.children.length} ${service.children.length === 1 ? "step" : "steps"} inside`
                : service.description || undefined
            }
            actions={
              <>
                <PublishToggle
                  published={service.published}
                  onToggle={async (next) => {
                    "use server";
                    await toggleServicePublished(service.id, next);
                  }}
                />
                <ReorderButtons
                  canMoveUp={index > 0}
                  canMoveDown={index < topLevel.length - 1}
                  onMoveUp={async () => {
                    "use server";
                    await reorderService(service.id, "up");
                  }}
                  onMoveDown={async () => {
                    "use server";
                    await reorderService(service.id, "down");
                  }}
                />
                <ConfirmDeleteButton
                  confirmText={`Delete the service “${service.title}” for good? You cannot get it back.`}
                  onDelete={async () => {
                    "use server";
                    await deleteService(service.id);
                  }}
                />
              </>
            }
          >
            <EditPanel>
              <ServiceForm action={updateService.bind(null, service.id)} initial={service} submitLabel="Save changes" />
            </EditPanel>

            {service.children.length > 0 && (
              <div className="mt-5 space-y-3 rounded-2xl bg-paper p-3 sm:p-4">
                <p className="px-1 text-sm font-bold uppercase tracking-[0.12em] text-plum-500">Steps inside “{service.title}”</p>
                {service.children.map((child, childIndex) => (
                  <ItemCard
                    key={child.id}
                    nested
                    thumb={<Thumb src={child.image} video={child.mediaType === "video"} size="sm" />}
                    title={child.title}
                    actions={
                      <>
                        <PublishToggle
                          published={child.published}
                          onToggle={async (next) => {
                            "use server";
                            await toggleServicePublished(child.id, next);
                          }}
                        />
                        <ReorderButtons
                          canMoveUp={childIndex > 0}
                          canMoveDown={childIndex < service.children.length - 1}
                          onMoveUp={async () => {
                            "use server";
                            await reorderService(child.id, "up");
                          }}
                          onMoveDown={async () => {
                            "use server";
                            await reorderService(child.id, "down");
                          }}
                        />
                        <ConfirmDeleteButton
                          confirmText={`Delete the step “${child.title}” for good? You cannot get it back.`}
                          onDelete={async () => {
                            "use server";
                            await deleteService(child.id);
                          }}
                        />
                      </>
                    }
                  >
                    <EditPanel>
                      <ServiceForm action={updateService.bind(null, child.id)} initial={child} submitLabel="Save changes" />
                    </EditPanel>
                  </ItemCard>
                ))}
              </div>
            )}
          </ItemCard>
        ))}
        {topLevel.length === 0 && <EmptyState icon="steps">No services yet. Press “Add a service or step” above.</EmptyState>}
      </div>
    </div>
  );
}
