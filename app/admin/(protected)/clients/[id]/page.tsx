import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { SaveButton } from "@/components/admin/SaveButton";
import { SaveForm } from "@/components/admin/SaveForm";
import { ClientLoginCard } from "@/components/clients/ClientLoginCard";
import { CameraForm, DocumentUpload, PaidButton, ShowUpdateButton, StageStatusSelect } from "@/components/clients/HomeTools";
import { card, danger, field, labelText, quiet } from "@/components/clients/styles";
import { UpdateComposer } from "@/components/clients/UpdateComposer";
import { formatDay, formatRs, progressOf } from "@/lib/homes";
import { prisma } from "@/lib/prisma";
import {
  addHome,
  addPayment,
  addStage,
  deleteCamera,
  deleteDocument,
  deleteHome,
  deletePayment,
  deleteStage,
  deleteUpdate,
  editStage,
  markMessagesRead,
  moveStage,
  replyToClient,
  updateHome,
} from "../actions";

const inputDate = (d: Date | null) => d?.toISOString().slice(0, 10) ?? "";
const kathmanduToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(new Date());

function Section({ id, title, note, children }: { id: string; title: string; note?: string; children: React.ReactNode }) {
  return (
    <section id={id} className={`${card} scroll-mt-20`}>
      <h2 className="text-base font-semibold">{title}</h2>
      {note && <p className="mt-1 text-sm text-bone/60">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default async function ManageHomePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const home = await prisma.home.findUnique({
    where: { id },
    include: {
      client: { include: { homes: { select: { id: true, title: true }, orderBy: { createdAt: "asc" } } } },
      stages: { orderBy: { order: "asc" } },
      updates: {
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
        include: { stage: { select: { name: true } }, photos: { select: { id: true }, orderBy: { order: "asc" } } },
      },
      payments: { orderBy: { order: "asc" } },
      documents: { orderBy: { createdAt: "desc" }, select: { id: true, name: true, createdAt: true } },
      cameras: { orderBy: { order: "asc" } },
      messages: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!home) notFound();

  const { client } = home;
  const progress = progressOf(home.stages);
  const paid = home.payments.filter((p) => p.paidAt).reduce((sum, p) => sum + p.amount, 0);
  const total = home.payments.reduce((sum, p) => sum + p.amount, 0);
  const unread = home.messages.filter((m) => m.from === "client" && !m.readAt).length;

  return (
    <div className="max-w-6xl">
      <Link href="/admin/clients" className="text-sm text-bone/60 hover:text-gold-200">
        ← Client Homes
      </Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl text-gold-metal">{home.title}</h1>
          <p className="mt-1 text-sm text-bone/65">
            {[client.name, home.location].filter(Boolean).join(" · ")} · {progress.done} of {progress.total} stages done
          </p>
        </div>
        <a href={`/client/${home.id}`} target="_blank" rel="noopener noreferrer" className={quiet}>
          See what the client sees
        </a>
      </div>
      {client.homes.length > 1 && (
        <nav aria-label="This client’s homes" className="mt-4 flex flex-wrap gap-2">
          {client.homes.map((h) => (
            <Link key={h.id} href={`/admin/clients/${h.id}`} aria-current={h.id === id ? "page" : undefined} className={`${quiet} ${h.id === id ? "border-gold-400/60 text-gold-200" : ""}`}>
              {h.title}
            </Link>
          ))}
        </nav>
      )}

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
        <div className="grid gap-5">
          <Section id="update" title="Post an update" note="The client sees it once all the photos have arrived.">
            <UpdateComposer homeId={id} stages={home.stages} client={client} today={kathmanduToday()} />
          </Section>

          <Section id="messages" title={unread ? `Messages (${unread} new)` : "Messages"}>
            {home.messages.length === 0 ? (
              <p className="text-sm text-bone/60">No messages yet. The client can ask questions from their page.</p>
            ) : (
              <ol className="max-h-96 space-y-3 overflow-y-auto pr-1">
                {home.messages.map((m) => (
                  <li key={m.id} className={`max-w-[85%] rounded-lg px-4 py-3 text-sm ${m.from === "team" ? "ml-auto bg-gold-400/10" : "bg-white/[0.06]"}`}>
                    <p className="whitespace-pre-wrap break-words">{m.body}</p>
                    <p className="mt-1.5 text-xs text-bone/55">
                      {m.from === "team" ? "You" : client.name} · {formatDay(m.createdAt)}
                    </p>
                  </li>
                ))}
              </ol>
            )}
            <SaveForm action={replyToClient.bind(null, id)} resetOnSuccess className="mt-4 grid gap-3">
              <textarea name="body" required rows={2} maxLength={2000} aria-label="Your message" placeholder={`Write to ${client.name}`} className={field} />
              <div>
                <SaveButton label="Send" />
              </div>
            </SaveForm>
            {unread > 0 && (
              <form action={markMessagesRead.bind(null, id)} className="mt-3">
                <button className={quiet}>Mark as read without replying</button>
              </form>
            )}
          </Section>

          <Section id="updates" title="Past updates">
            {home.updates.length === 0 && <p className="text-sm text-bone/60">Nothing posted yet.</p>}
            <ul className="divide-y divide-white/10">
              {home.updates.map((u) => (
                <li key={u.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium">
                        {u.title}
                        {!u.published && <span className="ml-2 text-xs text-amber-300">Hidden</span>}
                      </p>
                      <p className="mt-1 text-xs text-bone/60">{[formatDay(u.date), u.stage?.name].filter(Boolean).join(" · ")}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <ShowUpdateButton homeId={id} id={u.id} published={u.published} />
                      <ConfirmDeleteButton onDelete={deleteUpdate.bind(null, id, u.id)} confirmText={`Delete “${u.title}” and its photos? This cannot be undone.`} className={danger} />
                    </div>
                  </div>
                  {u.photos.length > 0 && (
                    <div className="mt-3 flex gap-2 overflow-x-auto">
                      {u.photos.map((p) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={p.id} src={`/api/home-file/thumb/${p.id}`} alt="" loading="lazy" className="h-16 w-20 shrink-0 rounded object-cover" />
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </Section>
        </div>

        <div className="grid gap-5">
          <Section id="stages" title="Stages" note="Change a status and the client’s progress moves with it.">
            <ol className="divide-y divide-white/10">
              {home.stages.map((s, i) => (
                <li key={s.id} className="py-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="min-w-0 text-sm">{s.name}</span>
                    <StageStatusSelect homeId={id} stage={s} />
                  </div>
                  <details className="text-xs text-bone/60">
                    <summary className="inline-block cursor-pointer py-1 hover:text-gold-200">Edit</summary>
                    <div className="flex flex-wrap items-center gap-2 pb-2 pt-1">
                      <SaveForm action={editStage.bind(null, id, s.id)} className="flex w-full flex-wrap items-end gap-2">
                        <input name="name" defaultValue={s.name} required maxLength={80} aria-label="Stage name" className={`${field} !mt-0`} />
                        {s.status === "done" && (
                          <label className={labelText}>
                            Finished on
                            <input name="doneAt" type="date" defaultValue={inputDate(s.doneAt)} className={field} />
                          </label>
                        )}
                        <SaveButton />
                      </SaveForm>
                      <form className="flex gap-1">
                        <button formAction={moveStage.bind(null, id, s.id, -1)} disabled={i === 0} aria-label={`Move ${s.name} up`} className={quiet}>
                          ↑
                        </button>
                        <button formAction={moveStage.bind(null, id, s.id, 1)} disabled={i === home.stages.length - 1} aria-label={`Move ${s.name} down`} className={quiet}>
                          ↓
                        </button>
                      </form>
                      <ConfirmDeleteButton onDelete={deleteStage.bind(null, id, s.id)} confirmText={`Remove the stage “${s.name}”? Its updates stay.`} label="Remove" className={danger} />
                    </div>
                  </details>
                </li>
              ))}
            </ol>
            <SaveForm action={addStage.bind(null, id)} resetOnSuccess className="mt-4 flex items-center gap-2">
              <input name="name" required maxLength={80} aria-label="New stage" placeholder="Add a stage" className={`${field} !mt-0`} />
              <SaveButton label="Add" />
            </SaveForm>
          </Section>

          <Section id="payments" title="Payments" note="A shared record only. No money moves through the site.">
            {home.payments.length > 0 && (
              <>
                <p className="text-sm text-bone/75">
                  {formatRs(paid)} paid of {formatRs(total)}
                </p>
                <ul className="mt-3 divide-y divide-white/10">
                  {home.payments.map((p) => (
                    <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                      <span>
                        {p.label}
                        <span className="block text-xs text-bone/60">
                          {formatRs(p.amount)}
                          {p.paidAt ? ` · paid ${formatDay(p.paidAt)}` : p.dueDate ? ` · due ${formatDay(p.dueDate)}` : ""}
                        </span>
                      </span>
                      <span className="flex items-center gap-1">
                        <PaidButton homeId={id} id={p.id} paid={!!p.paidAt} />
                        <ConfirmDeleteButton onDelete={deletePayment.bind(null, id, p.id)} className={danger} />
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <SaveForm action={addPayment.bind(null, id)} resetOnSuccess className="mt-4 grid grid-cols-2 gap-3">
              <label className={`${labelText} col-span-2`}>
                What it is for
                <input name="label" required maxLength={120} placeholder="Example: After foundation" className={field} />
              </label>
              <label className={labelText}>
                Amount (Rs.)
                <input name="amount" required inputMode="numeric" pattern="[0-9, ]+" className={field} />
              </label>
              <label className={labelText}>
                Due date
                <input name="dueDate" type="date" className={field} />
              </label>
              <div>
                <SaveButton label="Add payment" />
              </div>
            </SaveForm>
          </Section>

          <Section id="papers" title="Papers" note="Naksa, agreement, bills. Only this client can open them.">
            <ul className="mb-4 divide-y divide-white/10">
              {home.documents.map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <a href={`/api/home-file/document/${d.id}`} target="_blank" rel="noopener noreferrer" className="min-w-0 truncate underline decoration-white/25 underline-offset-4 hover:text-gold-200">
                    {d.name}
                  </a>
                  <ConfirmDeleteButton onDelete={deleteDocument.bind(null, id, d.id)} className={danger} />
                </li>
              ))}
            </ul>
            <DocumentUpload homeId={id} />
          </Section>

          <Section id="cameras" title="Site camera">
            <ul className="mb-4 divide-y divide-white/10">
              {home.cameras.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span>
                    {c.name}
                    <span className="block text-xs text-bone/60">{c.kind === "embed" ? "Plays on their page" : "Opens in the camera’s app"}</span>
                  </span>
                  <ConfirmDeleteButton onDelete={deleteCamera.bind(null, id, c.id)} label="Remove" confirmText={`Remove ${c.name} from the client’s page? Also stop sharing it in the camera’s own app.`} className={danger} />
                </li>
              ))}
            </ul>
            <CameraForm homeId={id} />
          </Section>

          <Section id="login" title="Client’s login">
            <ClientLoginCard homeId={id} client={client} lastSeen={client.lastSeenAt ? formatDay(client.lastSeenAt) : null} />
          </Section>

          <Section id="details" title="Home details">
            <SaveForm action={updateHome.bind(null, id)} className="grid grid-cols-2 gap-3">
              <label className={`${labelText} col-span-2`}>
                Name of the home
                <input name="title" required maxLength={120} defaultValue={home.title} className={field} />
              </label>
              <label className={`${labelText} col-span-2`}>
                Location
                <input name="location" maxLength={120} defaultValue={home.location ?? ""} className={field} />
              </label>
              <label className={labelText}>
                Work started
                <input name="startDate" type="date" defaultValue={inputDate(home.startDate)} className={field} />
              </label>
              <label className={labelText}>
                Expected to finish
                <input name="targetDate" type="date" defaultValue={inputDate(home.targetDate)} className={field} />
              </label>
              <label className={labelText}>
                Client&rsquo;s name
                <input name="name" required maxLength={120} defaultValue={client.name} className={field} />
              </label>
              <label className={labelText}>
                WhatsApp number
                <input name="phone" type="tel" maxLength={40} defaultValue={client.phone ?? ""} className={field} />
              </label>
              <label className="col-span-2 flex min-h-11 items-center gap-3 text-sm">
                <input name="finished" type="checkbox" defaultChecked={home.finished} className="h-5 w-5 accent-[#eabe3a]" />
                This home has been handed over
              </label>
              <div>
                <SaveButton />
              </div>
            </SaveForm>
            <details className="mt-5 border-t border-white/10 pt-4 text-sm text-bone/65">
              <summary className="cursor-pointer hover:text-gold-200">Add another home, or delete this one</summary>
              <form action={addHome.bind(null, client.id)} className="mt-4 grid gap-3">
                <input name="title" required maxLength={120} aria-label="Name of the new home" placeholder={`Another home for ${client.name}`} className={`${field} !mt-0`} />
                <button className={`${quiet} justify-self-start`}>Add home</button>
              </form>
              <div className="mt-5">
                <ConfirmDeleteButton
                  onDelete={deleteHome.bind(null, id)}
                  label="Delete this home"
                  confirmText={`Delete ${home.title} with all its photos, payments, papers and messages? This cannot be undone.`}
                />
              </div>
            </details>
          </Section>
        </div>
      </div>
    </div>
  );
}
