import { redirect } from "next/navigation";
import { EmptyState, PageHeader } from "@/components/admin/AdminUI";
import { AssistantBox } from "@/components/admin/assistant/AssistantBox";
import { RequestCard } from "@/components/admin/assistant/RequestCard";
import { RequestList } from "@/components/admin/assistant/RequestList";
import { Notice } from "@/components/simple/ui";
import { getSessionUser, isMain } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Ojaskaraa Assistant" };

const include = { photos: { select: { id: true }, orderBy: { order: "asc" as const } } };

export default async function AssistantPage() {
  const me = await getSessionUser();
  if (!me) redirect("/admin/login");

  // The main account: every request, open ones first.
  if (isMain(me)) {
    const [open, done] = await Promise.all([
      prisma.assistantRequest.findMany({ where: { status: { not: "done" } }, orderBy: { createdAt: "asc" }, include }),
      prisma.assistantRequest.findMany({ where: { status: "done" }, orderBy: { doneAt: "desc" }, take: 30, include }),
    ]);
    return (
      <div className="max-w-3xl">
        <PageHeader icon="list" title="Requests" intro="What the business owner asked for in the Ojaskaraa Assistant. Oldest first, so nothing waits too long.">
          {open.length > 0 ? (
            <Notice tone="red" icon="alert">
              <strong>
                {open.length} {open.length === 1 ? "request is" : "requests are"} waiting.
              </strong>{" "}
              Press <strong>Done</strong> when finished. They get a notification.
            </Notice>
          ) : (
            <Notice tone="green">Nothing is waiting. Well done!</Notice>
          )}
        </PageHeader>
        {open.length === 0 && done.length === 0 && <EmptyState icon="chat">No requests yet. They show up here the moment one is sent.</EmptyState>}
        <ul className="grid gap-4">
          {open.map((r) => (
            <RequestCard key={r.id} request={r} view="main" />
          ))}
        </ul>
        {done.length > 0 && (
          <details className="group mt-8">
            <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 text-lg font-bold text-plum-800 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-gold-500 [&::-webkit-details-marker]:hidden">
              Done ({done.length}) · tap to see
            </summary>
            <ul className="mt-3 grid gap-4">
              {done.map((r) => (
                <RequestCard key={r.id} request={r} view="main" />
              ))}
            </ul>
          </details>
        )}
      </div>
    );
  }

  // The business owner: the box, and their own requests.
  const mine = await prisma.assistantRequest.findMany({ where: { fromId: me.id }, orderBy: { createdAt: "desc" }, take: 50, include });
  return (
    <div className="max-w-3xl">
      <AssistantBox />
      <RequestList requests={mine} />
    </div>
  );
}
