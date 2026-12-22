import { prisma } from "@/lib/prisma";
import { PublishToggle } from "@/components/admin/PublishToggle";
import { ReorderButtons } from "@/components/admin/ReorderButtons";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { AddPanel, EditPanel, EmptyState, ItemCard, PageHeader, Thumb } from "@/components/admin/AdminUI";
import { Badge, type Tone } from "@/components/simple/ui";
import { SocialPostForm } from "./SocialPostForm";
import {
  createSocialPost,
  updateSocialPost,
  deleteSocialPost,
  toggleSocialPostPublished,
  reorderSocialPost,
} from "./actions";

const PLATFORM: Record<string, { label: string; tone: Tone }> = {
  INSTAGRAM: { label: "Instagram", tone: "red" },
  FACEBOOK: { label: "Facebook", tone: "blue" },
  TIKTOK: { label: "TikTok", tone: "grey" },
};

export default async function SocialAdminPage() {
  const posts = await prisma.socialPost.findMany({ orderBy: { order: "asc" } });

  return (
    <div className="max-w-4xl">
      <PageHeader
        icon="share"
        title="Social"
        intro="Posts and reels from Instagram, Facebook and TikTok that play on your website."
      />

      <AddPanel label="Add a post or reel" note="Copy the link of the post from the app (Share → Copy link) and paste it in.">
        <SocialPostForm action={createSocialPost} submitLabel="Add post" />
      </AddPanel>

      <div className="space-y-4">
        {posts.map((post, index) => {
          const p = PLATFORM[post.platform.toUpperCase()] ?? { label: post.platform, tone: "grey" as Tone };
          return (
            <ItemCard
              key={post.id}
              thumb={<Thumb src={post.thumbnail} />}
              title={post.caption || `${p.label} post`}
              tag={<Badge tone={p.tone}>{p.label}</Badge>}
              subtitle={<span className="break-all">{post.embedUrl}</span>}
              actions={
                <>
                  <PublishToggle
                    published={post.published}
                    onToggle={async (next) => {
                      "use server";
                      await toggleSocialPostPublished(post.id, next);
                    }}
                  />
                  <ReorderButtons
                    canMoveUp={index > 0}
                    canMoveDown={index < posts.length - 1}
                    onMoveUp={async () => {
                      "use server";
                      await reorderSocialPost(post.id, "up");
                    }}
                    onMoveDown={async () => {
                      "use server";
                      await reorderSocialPost(post.id, "down");
                    }}
                  />
                  <ConfirmDeleteButton
                    confirmText="Remove this post from your website? (It stays on the social app.)"
                    onDelete={async () => {
                      "use server";
                      await deleteSocialPost(post.id);
                    }}
                  />
                </>
              }
            >
              <EditPanel>
                <SocialPostForm action={updateSocialPost.bind(null, post.id)} initial={post} submitLabel="Save changes" />
              </EditPanel>
            </ItemCard>
          );
        })}
        {posts.length === 0 && <EmptyState icon="send">No posts yet. Press “Add a post or reel” above.</EmptyState>}
      </div>
    </div>
  );
}
