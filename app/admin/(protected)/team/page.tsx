import { prisma } from "@/lib/prisma";
import { PublishToggle } from "@/components/admin/PublishToggle";
import { ReorderButtons } from "@/components/admin/ReorderButtons";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { AddPanel, EditPanel, EmptyState, ItemCard, PageHeader, Thumb } from "@/components/admin/AdminUI";
import { Notice } from "@/components/simple/ui";
import { TeamMemberForm } from "./TeamMemberForm";
import {
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
  toggleTeamMemberPublished,
  reorderTeamMember,
} from "./actions";

export default async function TeamAdminPage() {
  const members = await prisma.teamMember.findMany({ orderBy: { order: "asc" } });

  const atLimit = members.length >= 2;

  return (
    <div className="max-w-4xl">
      <PageHeader
        icon="people"
        title="Team"
        intro="Two people are shown on your website: the Chairman and the Managing Director, each with a photo and a short message."
      />

      {atLimit ? (
        <div className="mb-8">
          <Notice tone="blue">Both people are already added. To put someone new, delete one first, then add the new person.</Notice>
        </div>
      ) : (
        <AddPanel label="Add a person">
          <TeamMemberForm action={createTeamMember} submitLabel="Add person" />
        </AddPanel>
      )}

      <div className="space-y-4">
        {members.map((member, index) => (
          <ItemCard
            key={member.id}
            thumb={<Thumb src={member.image} round />}
            title={member.name}
            subtitle={member.role}
            actions={
              <>
                <PublishToggle
                  published={member.published}
                  onToggle={async (next) => {
                    "use server";
                    await toggleTeamMemberPublished(member.id, next);
                  }}
                />
                <ReorderButtons
                  canMoveUp={index > 0}
                  canMoveDown={index < members.length - 1}
                  onMoveUp={async () => {
                    "use server";
                    await reorderTeamMember(member.id, "up");
                  }}
                  onMoveDown={async () => {
                    "use server";
                    await reorderTeamMember(member.id, "down");
                  }}
                />
                <ConfirmDeleteButton
                  confirmText={`Remove ${member.name} from your website for good? You cannot get it back.`}
                  onDelete={async () => {
                    "use server";
                    await deleteTeamMember(member.id);
                  }}
                />
              </>
            }
          >
            <EditPanel>
              <TeamMemberForm action={updateTeamMember.bind(null, member.id)} initial={member} submitLabel="Save changes" />
            </EditPanel>
          </ItemCard>
        ))}
        {members.length === 0 && <EmptyState icon="user">No one added yet. Press “Add a person” above.</EmptyState>}
      </div>
    </div>
  );
}
