import { prisma } from "@/lib/prisma";
import { PublishToggle } from "@/components/admin/PublishToggle";
import { ReorderButtons } from "@/components/admin/ReorderButtons";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { AddPanel, EditPanel, EmptyState, ItemCard, PageHeader, Thumb } from "@/components/admin/AdminUI";
import { Badge, type Tone } from "@/components/simple/ui";
import { TestimonialForm } from "./TestimonialForm";
import {
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
  toggleTestimonialPublished,
  reorderTestimonial,
} from "./actions";

const KIND: Record<string, { label: string; tone: Tone }> = {
  review: { label: "Written review", tone: "plum" },
  video: { label: "Video", tone: "blue" },
  photo: { label: "Photo", tone: "amber" },
};

export default async function TestimonialsAdminPage() {
  const testimonials = await prisma.testimonial.findMany({ orderBy: { order: "asc" } });

  return (
    <div className="max-w-4xl">
      <PageHeader
        icon="star"
        title="Reviews"
        intro="What your clients say. Written reviews and videos show under “Testimonials” on the website. Photos show under “Moments”."
      />

      <AddPanel label="Add a review, video or photo">
        <TestimonialForm action={createTestimonial} submitLabel="Add" />
      </AddPanel>

      <div className="space-y-4">
        {testimonials.map((t, index) => {
          const kind = KIND[t.kind] ?? KIND.review;
          return (
            <ItemCard
              key={t.id}
              thumb={<Thumb src={t.thumbnail} round={t.kind !== "photo"} />}
              title={t.customerName}
              tag={<Badge tone={kind.tone}>{kind.label}</Badge>}
              subtitle={
                <>
                  {t.rating ? <span className="mr-1.5 text-gold-600" aria-label={`${t.rating} stars`}>{"★".repeat(t.rating)}</span> : null}
                  {t.reviewText || (t.kind === "review" ? "No review text yet" : t.location || "")}
                </>
              }
              actions={
                <>
                  <PublishToggle
                    published={t.published}
                    onToggle={async (next) => {
                      "use server";
                      await toggleTestimonialPublished(t.id, next);
                    }}
                  />
                  <ReorderButtons
                    canMoveUp={index > 0}
                    canMoveDown={index < testimonials.length - 1}
                    onMoveUp={async () => {
                      "use server";
                      await reorderTestimonial(t.id, "up");
                    }}
                    onMoveDown={async () => {
                      "use server";
                      await reorderTestimonial(t.id, "down");
                    }}
                  />
                  <ConfirmDeleteButton
                    confirmText={`Delete this ${kind.label.toLowerCase()} from ${t.customerName} for good? You cannot get it back.`}
                    onDelete={async () => {
                      "use server";
                      await deleteTestimonial(t.id);
                    }}
                  />
                </>
              }
            >
              <EditPanel>
                <TestimonialForm action={updateTestimonial.bind(null, t.id)} initial={t} submitLabel="Save changes" />
              </EditPanel>
            </ItemCard>
          );
        })}
        {testimonials.length === 0 && <EmptyState icon="chat">No reviews yet. Press “Add a review, video or photo” above.</EmptyState>}
      </div>
    </div>
  );
}
