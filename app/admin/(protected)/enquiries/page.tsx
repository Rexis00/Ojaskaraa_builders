import { prisma } from "@/lib/prisma";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { EmptyState, PageHeader } from "@/components/admin/AdminUI";
import { Icon } from "@/components/simple/Icon";
import { Badge, Notice, buttonClass, type Tone } from "@/components/simple/ui";
import type { IconName } from "@/components/simple/Icon";
import { markEnquiryStatus, deleteEnquiry } from "./actions";

const STATUS: Record<string, { tone: Tone; icon: IconName; label: string }> = {
  new: { tone: "red", icon: "alert", label: "New" },
  read: { tone: "amber", icon: "eye", label: "Seen" },
  handled: { tone: "green", icon: "check", label: "Done" },
};

function formatDate(d: Date) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kathmandu" }).format(d);
}

export default async function EnquiriesAdminPage() {
  const enquiries = await prisma.enquiry.findMany({ orderBy: { createdAt: "desc" } });
  const newCount = enquiries.filter((e) => e.status === "new").length;

  return (
    <div className="max-w-3xl">
      <PageHeader icon="mail" title="Enquiries" intro="Messages people send through the “Contact” form on your website. Newest first.">
        {newCount > 0 ? (
          <Notice tone="red" icon="alert">
            <strong>
              {newCount} new {newCount === 1 ? "enquiry" : "enquiries"}.
            </strong>{" "}
            Call or email them back, then press <strong>“Mark as done”</strong>.
          </Notice>
        ) : enquiries.length > 0 ? (
          <Notice tone="green">All enquiries have been seen. Well done!</Notice>
        ) : null}
      </PageHeader>

      <div className="space-y-4">
        {enquiries.length === 0 && (
          <EmptyState icon="chat">No enquiries yet. They show up here as soon as someone sends the contact form.</EmptyState>
        )}

        {enquiries.map((e) => {
          const status = STATUS[e.status] ?? STATUS.new;
          return (
            <article
              key={e.id}
              className={`rounded-2xl border-2 bg-white p-5 shadow-[0_10px_30px_-24px_rgba(43,29,63,0.4)] sm:p-6 ${
                e.status === "new" ? "border-red-200" : "border-line"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold text-plum-900">{e.name}</h2>
                    <Badge tone={status.tone} icon={status.icon}>
                      {status.label}
                    </Badge>
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-base text-plum-500">
                    <Icon name="clock" className="h-4 w-4" />
                    {formatDate(e.createdAt)}
                  </p>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-wrap rounded-xl bg-paper px-4 py-3.5 text-lg leading-relaxed text-plum-900">{e.message}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                {e.phone && (
                  <a href={`tel:${e.phone}`} className={buttonClass("green", true)}>
                    <Icon name="phone" className="h-5 w-5" />
                    Call {e.phone}
                  </a>
                )}
                <a href={`mailto:${e.email}`} className={`${buttonClass("outline", true)} max-w-full`}>
                  <Icon name="send" className="h-5 w-5 shrink-0" />
                  <span className="truncate">Email {e.email}</span>
                </a>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                {e.status !== "handled" && (
                  <form
                    action={async () => {
                      "use server";
                      await markEnquiryStatus(e.id, "handled");
                    }}
                  >
                    <button type="submit" className={buttonClass("primary", true)}>
                      <Icon name="check" className="h-5 w-5" />
                      Mark as done
                    </button>
                  </form>
                )}
                {e.status === "new" && (
                  <form
                    action={async () => {
                      "use server";
                      await markEnquiryStatus(e.id, "read");
                    }}
                  >
                    <button type="submit" className={buttonClass("outline", true)}>
                      <Icon name="eye" className="h-5 w-5" />
                      Mark as seen
                    </button>
                  </form>
                )}
                {e.status === "handled" && (
                  <form
                    action={async () => {
                      "use server";
                      await markEnquiryStatus(e.id, "read");
                    }}
                  >
                    <button type="submit" className={buttonClass("outline", true)}>
                      Not done yet
                    </button>
                  </form>
                )}
                <span className="flex-1" />
                <ConfirmDeleteButton
                  confirmText={`Delete the enquiry from ${e.name} for good? You cannot get it back.`}
                  onDelete={async () => {
                    "use server";
                    await deleteEnquiry(e.id);
                  }}
                />
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
