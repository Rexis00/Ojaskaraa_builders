import { prisma } from "@/lib/prisma";
import { PublishToggle } from "@/components/admin/PublishToggle";
import { ReorderButtons } from "@/components/admin/ReorderButtons";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { AddPanel, EditPanel, EmptyState, ItemCard, PageHeader, Thumb } from "@/components/admin/AdminUI";
import { Badge } from "@/components/simple/ui";
import { MediaFeatureForm } from "./MediaFeatureForm";
import {
  createMediaFeature,
  updateMediaFeature,
  deleteMediaFeature,
  toggleMediaFeaturePublished,
  reorderMediaFeature,
} from "./actions";

const TYPE_LABEL: Record<string, string> = { article: "News article", podcast: "Podcast", interview: "Interview", tv: "TV / video" };

export default async function MediaCoverageAdminPage() {
  const features = await prisma.mediaFeature.findMany({ orderBy: { order: "asc" } });

  return (
    <div className="max-w-4xl">
      <PageHeader
        icon="newspaper"
        title="Media Coverage"
        intro="News stories, TV shows, interviews and podcasts about your company. They are shown on the homepage."
      />

      <AddPanel label="Add a news story or show">
        <MediaFeatureForm action={createMediaFeature} submitLabel="Add story" />
      </AddPanel>

      <div className="space-y-4">
        {features.map((f, index) => (
          <ItemCard
            key={f.id}
            thumb={<Thumb src={f.thumbnail} />}
            title={f.title}
            tag={<Badge tone="blue">{TYPE_LABEL[f.type] ?? f.type}</Badge>}
            subtitle={f.outlet}
            actions={
              <>
                <PublishToggle
                  published={f.published}
                  onToggle={async (next) => {
                    "use server";
                    await toggleMediaFeaturePublished(f.id, next);
                  }}
                />
                <ReorderButtons
                  canMoveUp={index > 0}
                  canMoveDown={index < features.length - 1}
                  onMoveUp={async () => {
                    "use server";
                    await reorderMediaFeature(f.id, "up");
                  }}
                  onMoveDown={async () => {
                    "use server";
                    await reorderMediaFeature(f.id, "down");
                  }}
                />
                <ConfirmDeleteButton
                  confirmText={`Delete “${f.title}” for good? You cannot get it back.`}
                  onDelete={async () => {
                    "use server";
                    await deleteMediaFeature(f.id);
                  }}
                />
              </>
            }
          >
            <EditPanel>
              <MediaFeatureForm action={updateMediaFeature.bind(null, f.id)} initial={f} submitLabel="Save changes" />
            </EditPanel>
          </ItemCard>
        ))}
        {features.length === 0 && <EmptyState icon="paper">No news stories yet. Press “Add a news story or show” above.</EmptyState>}
      </div>
    </div>
  );
}
