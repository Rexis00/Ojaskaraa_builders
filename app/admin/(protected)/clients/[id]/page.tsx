import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { SaveButton } from "@/components/admin/SaveButton";
import { SaveForm } from "@/components/admin/SaveForm";
import { checksFor, kathmanduToday, lastUpdateText, startOfToday } from "@/components/clients/attention";
import { ClientLoginCard } from "@/components/clients/ClientLoginCard";
import { CameraForm, DocumentUpload, PaidButton, ShowUpdateButton, StageStatusSelect } from "@/components/clients/HomeTools";
import { buttonClass, divider, field, hint, label, subhead } from "@/components/clients/styles";
import { UpdateComposer } from "@/components/clients/UpdateComposer";
import { Icon, type IconName } from "@/components/simple/Icon";
import { Badge, Card, CardTitle, ProgressRing, STAGE_LOOK, TONE } from "@/components/simple/ui";
import { DAYS_TO_PAY, formatDay, formatRs, progressOf } from "@/lib/homes";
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

/** A plain "more" disclosure for things that are rarely needed. */
/** An "add" form: open while there is nothing yet, one tap away once there is. */
function AddSection({ hasItems, title, children }: { hasItems: boolean; title: string; children: React.ReactNode }) {
  if (hasItems) {
    return (
      <More title={title} icon="plus">
        {children}
      </More>
    );
  }
  return (
    <div>
      <h3 className={subhead}>{title}</h3>
      {children}
    </div>
  );
}

function More({ title, icon = "pencil", children }: { title: string; icon?: IconName; children: React.ReactNode }) {
  return (
    <details className={`group ${divider}`}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2.5 rounded-xl text-base font-semibold text-plum-700 hover:text-plum-900 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-gold-500 [&::-webkit-details-marker]:hidden">
        <Icon name={icon} className="h-5 w-5" />
        {title}
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="ml-auto h-5 w-5 transition-transform group-open:rotate-180"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <div className="pt-4">{children}</div>
    </details>
  );
}

const JUMPS: { id: string; icon: IconName; text: string }[] = [
  { id: "update", icon: "camera", text: "Update" },
  { id: "messages", icon: "chat", text: "Messages" },
  { id: "stages", icon: "steps", text: "Stages" },
  { id: "payments", icon: "money", text: "Payments" },
  { id: "papers", icon: "paper", text: "Papers" },
  { id: "cameras", icon: "camera", text: "Camera" },
  { id: "updates", icon: "photo", text: "Past updates" },
  { id: "login", icon: "key", text: "Login" },
  { id: "details", icon: "pencil", text: "Details" },
];

export default async function ManageHomePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const home = await prisma.home.findUnique({
    where: { id },
    include: {
      client: {
        include: {
          homes: {
            select: { id: true, title: true },
            orderBy: { createdAt: "asc" },
          },
        },
      },
      stages: { orderBy: { order: "asc" } },
      updates: {
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
        include: {
          stage: { select: { name: true } },
          photos: { select: { id: true }, orderBy: { order: "asc" } },
        },
      },
      payments: { orderBy: { order: "asc" } },
      documents: {
        orderBy: { createdAt: "desc" },
        select: { id: true, name: true, createdAt: true },
      },
      cameras: { orderBy: { order: "asc" } },
      messages: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!home) notFound();

  const { client } = home;
  const first = client.name.split(" ")[0] || client.name;
  const progress = progressOf(home.stages);
  const stageName = new Map(home.stages.map((s) => [s.id, s.name]));
  const paid = home.payments.filter((p) => p.paidAt).reduce((sum, p) => sum + p.amount, 0);
  const total = home.payments.reduce((sum, p) => sum + p.amount, 0);
  const unread = home.messages.filter((m) => m.from === "client" && !m.readAt).length;
  const today = startOfToday();
  const isOverdue = (p: { paidAt: Date | null; dueDate: Date | null }) => !p.paidAt && !!p.dueDate && p.dueDate < today;
  const lastPublished = home.updates.find((u) => u.published)?.date ?? null;
  const checks = checksFor(
    {
      id,
      finished: home.finished,
      targetDate: home.targetDate,
      lastUpdate: lastPublished,
      unread,
      overdue: home.payments.filter(isOverdue),
      client,
      cameras: home.cameras.length,
    },
    formatRs,
  );
  const last = lastUpdateText(lastPublished);

  return (
    <div className="mx-auto max-w-[760px] text-plum-900">
      <Link
        href="/admin/clients"
        className="inline-flex min-h-11 items-center gap-2 rounded-lg text-base font-semibold text-plum-700 hover:text-plum-900 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-gold-500"
      >
        <Icon name="back" className="h-5 w-5" />
        All client homes
      </Link>

      {/* Header */}
      <header className="mt-2 rounded-3xl border border-line bg-white p-5 shadow-[0_14px_40px_-26px_rgba(43,29,63,0.45)] sm:p-7">
        <div className="flex flex-col-reverse gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="font-display text-3xl leading-tight text-plum-900 sm:text-4xl">{home.title}</h1>
            <p className="mt-2 flex items-center gap-2 text-lg text-plum-700">
              <Icon name="user" className="h-5 w-5 shrink-0" />
              {client.name}
            </p>
            {home.location && (
              <p className="mt-1 flex items-center gap-2 text-lg text-plum-500">
                <Icon name="home" className="h-5 w-5 shrink-0" />
                {home.location}
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              {home.finished ? (
                <Badge tone="blue" icon="home">
                  Handed over
                </Badge>
              ) : (
                <>
                  {progress.now && (
                    <Badge tone="amber" icon="clock">
                      Now: {progress.now}
                    </Badge>
                  )}
                  <Badge tone={last.tone} icon="camera">
                    {last.text}
                  </Badge>
                </>
              )}
            </div>
          </div>
          <ProgressRing percent={progress.bar} size={132} label={`${progress.done} of ${progress.total} done`} />
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <a href="#update" className={`${buttonClass("gold")} w-full !min-h-16 text-xl sm:col-span-2`}>
            <Icon name="camera" className="h-6 w-6" />
            <span>Post today&rsquo;s update</span>
          </a>
          <a href="#messages" className={`${buttonClass(unread ? "primary" : "outline")} w-full`}>
            <Icon name="chat" className="h-6 w-6" />
            <span>Messages</span>
            {unread > 0 && <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-sm font-bold text-white">{unread}</span>}
          </a>
          <a href={`/client/${home.id}`} target="_blank" rel="noopener noreferrer" className={`${buttonClass("outline")} w-full`}>
            <Icon name="eye" className="h-6 w-6" />
            <span>See what the client sees</span>
          </a>
        </div>
      </header>

      {client.homes.length > 1 && (
        <nav aria-label="This client’s homes" className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-base text-plum-500">{first}&rsquo;s homes:</span>
          {client.homes.map((h) => (
            <Link
              key={h.id}
              href={`/admin/clients/${h.id}`}
              aria-current={h.id === id ? "page" : undefined}
              className={`inline-flex min-h-11 items-center rounded-full border-2 px-4 text-base font-semibold ${
                h.id === id ? "border-plum-800 bg-plum-800 text-white" : "border-line bg-white text-plum-800 hover:border-plum-700"
              }`}
            >
              {h.title}
            </Link>
          ))}
        </nav>
      )}

      {/* To check */}
      <section aria-labelledby="to-check" className="mt-5">
        {checks.length === 0 ? (
          <div className="flex items-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
              <Icon name="check" className="h-6 w-6" />
            </span>
            <div>
              <h2 id="to-check" className="text-lg font-bold text-emerald-800">
                All good
              </h2>
              <p className="text-base text-emerald-800">Nothing to check on this home right now.</p>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <h2 id="to-check" className="text-xl font-bold text-plum-900">
              To check
            </h2>
            <ul className="mt-3 grid gap-2.5">
              {checks.map((c) => (
                <li key={c.key} className={`flex flex-wrap items-center gap-3 rounded-xl px-4 py-3 ${TONE[c.tone].soft}`}>
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${TONE[c.tone].strong}`}>
                    <Icon name={c.icon} className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1 text-base font-semibold">{c.text}</span>
                  <a href={`#${c.section}`} className={`${buttonClass("outline", true)} ml-auto`}>
                    {c.fix}
                    <Icon name="arrow" className="h-4 w-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Jump to a section */}
      <nav aria-label="Parts of this page" className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1">
        {JUMPS.map((j) => (
          <a
            key={j.id}
            href={`#${j.id}`}
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-line bg-white px-4 text-base font-medium text-plum-800 hover:border-plum-700 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-gold-500"
          >
            <Icon name={j.icon} className="h-4 w-4" />
            {j.text}
          </a>
        ))}
      </nav>

      <div className="mt-5 grid gap-5">
        {/* Post an update */}
        <Card id="update" className="border-2 border-gold-300">
          <CardTitle icon="camera" title="Post an update" note={`Photos and one line about today’s work. ${first} sees it on their page.`} />
          <UpdateComposer homeId={id} stages={home.stages} client={client} today={kathmanduToday()} />
        </Card>

        {/* Messages */}
        <Card id="messages">
          <CardTitle
            icon="chat"
            tone={unread ? "red" : "plum"}
            title={unread ? `Messages (${unread} new)` : "Messages"}
            note={`Questions from ${first}. Your reply shows on their page.`}
          />
          {home.messages.length === 0 ? (
            <p className="rounded-xl bg-paper px-4 py-4 text-base text-plum-500">No messages yet. {first} can ask questions from their page.</p>
          ) : (
            <ol className="max-h-[28rem] space-y-3 overflow-y-auto rounded-xl bg-paper p-3 sm:p-4">
              {home.messages.map((m) => {
                const team = m.from === "team";
                const isNew = !team && !m.readAt;
                return (
                  <li
                    key={m.id}
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-base ${
                      team
                        ? "ml-auto rounded-br-md bg-plum-800 text-white"
                        : `rounded-bl-md bg-white text-plum-900 ring-1 ${isNew ? "ring-2 ring-red-300" : "ring-line"}`
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{m.body}</p>
                    <p className={`mt-1.5 text-sm ${team ? "text-white/75" : "text-plum-500"}`}>
                      {team ? "You" : client.name} · {formatDay(m.createdAt)}
                      {isNew && <span className="ml-2 font-semibold text-red-700">New</span>}
                    </p>
                  </li>
                );
              })}
            </ol>
          )}
          <SaveForm action={replyToClient.bind(null, id)} resetOnSuccess className="mt-4 grid gap-3">
            <label className={label}>
              Your reply
              <textarea name="body" required rows={3} maxLength={2000} placeholder={`Write to ${first}`} className={field} />
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <SaveButton label="Send" />
            </div>
          </SaveForm>
          {unread > 0 && (
            <form action={markMessagesRead.bind(null, id)} className="mt-3">
              <button className={buttonClass("outline", true)}>
                <Icon name="check" className="h-5 w-5" />
                Mark as read without replying
              </button>
            </form>
          )}
        </Card>

        {/* Stages */}
        <Card id="stages">
          <CardTitle icon="steps" title="Work stages" note={`Change a stage and ${first}'s progress moves with it.`} />
          {(() => {
            const row = (s: (typeof home.stages)[number], i: number) => {
              const look = STAGE_LOOK[s.status] ?? STAGE_LOOK.todo;
              return (
                <li
                  key={s.id}
                  className={`flex flex-col gap-3 rounded-xl border-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${
                    s.status === "doing"
                      ? "border-amber-200 bg-amber-50/50"
                      : s.status === "done"
                        ? "border-emerald-100 bg-emerald-50/40"
                        : "border-line bg-white"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${TONE[look.tone].soft}`}>{i + 1}</span>
                    <span className="min-w-0">
                      <span className="block text-lg font-semibold leading-snug text-plum-900">{s.name}</span>
                      {s.status === "done" && s.doneAt && <span className="block text-sm text-plum-500">Finished {formatDay(s.doneAt)}</span>}
                    </span>
                  </span>
                  <StageStatusSelect homeId={id} stage={s} />
                </li>
              );
            };
            // Finished steps at the start fold into one line, so the page stays short.
            const lead = home.stages.findIndex((s) => s.status !== "done");
            const folded = (lead === -1 ? home.stages.length : lead) >= 2 ? (lead === -1 ? home.stages.length : lead) : 0;
            return (
              <>
                {folded > 0 && (
                  <details className="group mb-2.5 rounded-xl border-2 border-emerald-100 bg-emerald-50/50">
                    <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 rounded-xl px-4 font-semibold text-emerald-800 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-gold-500 [&::-webkit-details-marker]:hidden">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                        <Icon name="check" className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">{folded} stages done · tap to see them</span>
                      <svg
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                        className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </summary>
                    <ol className="grid gap-2.5 px-2 pb-2">{home.stages.slice(0, folded).map((s, i) => row(s, i))}</ol>
                  </details>
                )}
                {(() => {
                  // Stages far ahead fold away too: the page shows what is happening now and next.
                  const rest = home.stages.slice(folded);
                  let active = -1;
                  rest.forEach((s, i) => {
                    if (s.status !== "todo") active = i;
                  });
                  const show = Math.max(active + 2, 2);
                  const cut = rest.length - show >= 2 ? show : rest.length;
                  return (
                    <>
                      <ol className="grid gap-2.5">{rest.slice(0, cut).map((s, i) => row(s, folded + i))}</ol>
                      {cut < rest.length && (
                        <details className="group mt-2.5 rounded-xl border-2 border-line bg-white">
                          <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 rounded-xl px-4 font-semibold text-plum-700 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-gold-500 [&::-webkit-details-marker]:hidden">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-stone-300 bg-white text-stone-600">
                              <Icon name="steps" className="h-5 w-5" />
                            </span>
                            <span className="min-w-0 flex-1">{rest.length - cut} more stages to come · tap to see them</span>
                            <svg
                              viewBox="0 0 24 24"
                              aria-hidden="true"
                              className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2}
                            >
                              <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </summary>
                          <ol className="grid gap-2.5 px-2 pb-2">{rest.slice(cut).map((s, i) => row(s, folded + cut + i))}</ol>
                        </details>
                      )}
                    </>
                  );
                })()}
              </>
            );
          })()}

          <More title="Change, add or remove stages">
            <ul className="grid gap-4">
              {home.stages.map((s, i) => (
                <li key={s.id} className="rounded-xl border border-line p-4">
                  <SaveForm action={editStage.bind(null, id, s.id)} className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
                    <label className={label}>
                      Stage {i + 1}
                      <input name="name" defaultValue={s.name} required maxLength={80} className={field} />
                    </label>
                    {s.status === "done" && (
                      <label className={label}>
                        Finished on
                        <input name="doneAt" type="date" defaultValue={inputDate(s.doneAt)} className={field} />
                      </label>
                    )}
                    <div className="sm:col-span-2">
                      <SaveButton />
                    </div>
                  </SaveForm>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <form className="flex gap-2">
                      <button formAction={moveStage.bind(null, id, s.id, -1)} disabled={i === 0} className={buttonClass("outline", true)}>
                        <span aria-hidden="true">↑</span> Move up
                      </button>
                      <button formAction={moveStage.bind(null, id, s.id, 1)} disabled={i === home.stages.length - 1} className={buttonClass("outline", true)}>
                        <span aria-hidden="true">↓</span> Move down
                      </button>
                    </form>
                    <ConfirmDeleteButton
                      onDelete={deleteStage.bind(null, id, s.id)}
                      confirmText={`Remove the stage “${s.name}”? Its updates stay.`}
                      label="Remove"
                    />
                  </div>
                </li>
              ))}
            </ul>
            <SaveForm action={addStage.bind(null, id)} resetOnSuccess className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
              <label className={label}>
                New stage
                <input name="name" required maxLength={80} placeholder="Example: Boundary wall" className={field} />
              </label>
              <div>
                <SaveButton label="Add" />
              </div>
            </SaveForm>
          </More>
        </Card>

        {/* Payments */}
        <Card id="payments">
          <CardTitle icon="money" title="Payments" note="A shared record only. No money moves through the site." />
          {home.payments.length > 0 && (
            <>
              <div className="rounded-xl bg-paper px-4 py-4">
                <p className="text-lg font-bold text-plum-900">
                  {formatRs(paid)} paid of {formatRs(total)}
                </p>
                <div className="mt-2.5 h-3 overflow-hidden rounded-full bg-plum-100" aria-hidden="true">
                  <div
                    className="h-full rounded-full bg-emerald-500"
                    style={{
                      width: `${total ? Math.round((paid / total) * 100) : 0}%`,
                    }}
                  />
                </div>
              </div>
              <ul className="mt-4 grid gap-2.5">
                {home.payments.map((p) => {
                  const late = isOverdue(p);
                  return (
                    <li
                      key={p.id}
                      className={`flex flex-wrap items-center gap-3 rounded-xl border-2 px-4 py-3 ${late ? "border-red-200 bg-red-50/50" : p.paidAt ? "border-emerald-100" : "border-line"}`}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-lg font-semibold text-plum-900">{p.label}</p>
                        <p className="text-base text-plum-700">{formatRs(p.amount)}</p>
                        <div className="mt-1.5">
                          {p.paidAt ? (
                            <Badge tone="green" icon="check">
                              Paid {formatDay(p.paidAt)}
                            </Badge>
                          ) : late ? (
                            <Badge tone="red" icon="alert">
                              Overdue since {formatDay(p.dueDate!)}
                            </Badge>
                          ) : p.dueDate ? (
                            <Badge tone="grey" icon="clock">
                              Due {formatDay(p.dueDate)}
                            </Badge>
                          ) : p.stageId && stageName.get(p.stageId) ? (
                            <Badge tone="blue" icon="steps">
                              Due {DAYS_TO_PAY} days after “{stageName.get(p.stageId)}” is done
                            </Badge>
                          ) : (
                            <Badge tone="grey" icon="clock">
                              Not paid yet
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <PaidButton homeId={id} id={p.id} paid={!!p.paidAt} />
                        <ConfirmDeleteButton onDelete={deletePayment.bind(null, id, p.id)} confirmText={`Delete the payment “${p.label}”?`} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          <AddSection hasItems={home.payments.length > 0} title="Add a payment">
            <SaveForm action={addPayment.bind(null, id)} resetOnSuccess className="grid gap-4 sm:grid-cols-2">
              <label className={`${label} sm:col-span-2`}>
                What it is for
                <input name="label" required maxLength={120} placeholder="Example: After foundation" className={field} />
              </label>
              <label className={label}>
                Amount (Rs.)
                <input name="amount" required inputMode="numeric" pattern="[0-9, ]+" placeholder="500000" className={field} />
              </label>
              <label className={label}>
                Due date
                <input name="dueDate" type="date" className={field} />
              </label>
              <label className={`${label} sm:col-span-2`}>
                Or: due when a stage is finished
                <select name="stageId" defaultValue="" className={field}>
                  <option value="">No, use the date above</option>
                  {home.stages.map((s) => (
                    <option key={s.id} value={s.id}>
                      When “{s.name}” is done
                    </option>
                  ))}
                </select>
                <span className={`${hint} block font-normal`}>
                  The payment then becomes due by itself {DAYS_TO_PAY} days after that stage is marked done, and {first} gets a notification.
                </span>
              </label>
              <div className="sm:col-span-2">
                <SaveButton label="Add payment" />
              </div>
            </SaveForm>
          </AddSection>
        </Card>

        {/* Papers */}
        <Card id="papers">
          <CardTitle icon="paper" title="Papers" note={`Naksa, agreement, bills. Only ${first} can open them.`} />
          {home.documents.length > 0 && (
            <ul className="mb-2 grid gap-2">
              {home.documents.map((d) => (
                <li key={d.id} className="flex items-center gap-3 rounded-xl border border-line px-4 py-2">
                  <Icon name="paper" className="h-6 w-6 shrink-0 text-plum-700" />
                  <a
                    href={`/api/home-file/document/${d.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-11 min-w-0 flex-1 items-center truncate text-lg font-semibold text-plum-900 underline decoration-plum-500/40 underline-offset-4 hover:decoration-plum-800"
                  >
                    {d.name}
                  </a>
                  <ConfirmDeleteButton onDelete={deleteDocument.bind(null, id, d.id)} confirmText={`Delete “${d.name}”?`} />
                </li>
              ))}
            </ul>
          )}
          <AddSection hasItems={home.documents.length > 0} title="Add a paper">
            <DocumentUpload homeId={id} />
          </AddSection>
        </Card>

        {/* Cameras */}
        <Card id="cameras">
          <CardTitle icon="camera" title="Site camera" note={`Let ${first} watch the site live.`} />
          {home.cameras.length > 0 && (
            <ul className="mb-2 grid gap-2">
              {home.cameras.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-line px-4 py-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-50 text-sky-800">
                    <Icon name="camera" className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-semibold text-plum-900">{c.name}</span>
                    <span className="block text-base text-plum-500">{c.kind === "embed" ? "Plays on their page" : "Opens in the camera’s app"}</span>
                  </span>
                  <ConfirmDeleteButton
                    onDelete={deleteCamera.bind(null, id, c.id)}
                    label="Remove"
                    confirmText={`Remove ${c.name} from the client’s page? Also stop sharing it in the camera’s own app.`}
                  />
                </li>
              ))}
            </ul>
          )}
          <AddSection hasItems={home.cameras.length > 0} title={home.cameras.length ? "Add another camera" : "Add a camera"}>
            <CameraForm homeId={id} />
          </AddSection>
        </Card>

        {/* Past updates */}
        <Card id="updates">
          <CardTitle icon="photo" title="Past updates" note="Everything you have posted, newest first." />
          {home.updates.length === 0 && <p className="rounded-xl bg-paper px-4 py-4 text-base text-plum-500">Nothing posted yet.</p>}
          <ul className="grid gap-3">
            {home.updates.map((u) => (
              <li key={u.id} className={`min-w-0 rounded-xl border-2 p-4 ${u.published ? "border-line" : "border-amber-200 bg-amber-50/40"}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-lg font-semibold text-plum-900">{u.title}</p>
                    <p className="mt-0.5 text-base text-plum-500">{[formatDay(u.date), u.stage?.name].filter(Boolean).join(" · ")}</p>
                  </div>
                  {u.published ? (
                    <Badge tone="green" icon="eye">
                      Client can see
                    </Badge>
                  ) : (
                    <Badge tone="amber" icon="lock">
                      Hidden
                    </Badge>
                  )}
                </div>
                {u.photos.length > 0 && (
                  <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                    {u.photos.map((p) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={p.id}
                        src={`/api/home-file/thumb/${p.id}`}
                        alt=""
                        loading="lazy"
                        className="h-20 w-24 shrink-0 rounded-lg object-cover ring-1 ring-line"
                      />
                    ))}
                  </div>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <ShowUpdateButton homeId={id} id={u.id} published={u.published} />
                  <ConfirmDeleteButton
                    onDelete={deleteUpdate.bind(null, id, u.id)}
                    confirmText={`Delete “${u.title}” and its photos? This cannot be undone.`}
                  />
                </div>
              </li>
            ))}
          </ul>
        </Card>

        {/* Login */}
        <Card id="login">
          <CardTitle icon="key" title={`${first}'s login`} note="What they type to open their page." />
          <ClientLoginCard homeId={id} client={client} lastSeen={client.lastSeenAt ? formatDay(client.lastSeenAt) : null} />
        </Card>

        {/* Details */}
        <Card id="details">
          <CardTitle icon="pencil" title="Home details" note="Name, place, dates and phone number." />
          <dl className="grid gap-x-6 gap-y-3 rounded-xl bg-paper px-4 py-4 text-base sm:grid-cols-2">
            {(
              [
                ["Location", home.location || "Not added"],
                ["Work started", home.startDate ? formatDay(home.startDate) : "Not added"],
                ["Expected to finish", home.targetDate ? formatDay(home.targetDate) : "Not added"],
                ["WhatsApp", client.phone || "Not added"],
              ] as const
            ).map(([k, v]) => (
              <div key={k}>
                <dt className="text-sm text-plum-500">{k}</dt>
                <dd className={`font-semibold ${v === "Not added" ? "text-plum-500" : "text-plum-900"}`}>{v}</dd>
              </div>
            ))}
          </dl>
          <More title="Change these details" icon="pencil">
            <SaveForm action={updateHome.bind(null, id)} className="grid gap-4 sm:grid-cols-2">
              <label className={`${label} sm:col-span-2`}>
                Name of the home
                <input name="title" required maxLength={120} defaultValue={home.title} className={field} />
              </label>
              <label className={`${label} sm:col-span-2`}>
                Location
                <input name="location" maxLength={120} defaultValue={home.location ?? ""} className={field} />
              </label>
              <label className={label}>
                Work started
                <input name="startDate" type="date" defaultValue={inputDate(home.startDate)} className={field} />
              </label>
              <label className={label}>
                Expected to finish
                <input name="targetDate" type="date" defaultValue={inputDate(home.targetDate)} className={field} />
              </label>
              <label className={label}>
                Client&rsquo;s name
                <input name="name" required maxLength={120} defaultValue={client.name} className={field} />
              </label>
              <label className={label}>
                WhatsApp number
                <input name="phone" type="tel" maxLength={40} defaultValue={client.phone ?? ""} className={field} />
              </label>
              <label className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-2 border-line bg-paper px-4 text-base font-semibold text-plum-900 sm:col-span-2">
                <input name="finished" type="checkbox" defaultChecked={home.finished} className="h-6 w-6 accent-[#3a2a52]" />
                This home has been handed over
              </label>
              <div className="sm:col-span-2">
                <SaveButton />
              </div>
            </SaveForm>
          </More>

          <More title="Add another home, or delete this one" icon="plus">
            <form action={addHome.bind(null, client.id)} className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
              <label className={label}>
                Another home for {client.name}
                <input name="title" required maxLength={120} placeholder="Example: Shop in Bharatpur" className={field} />
              </label>
              <button className={buttonClass("outline")}>
                <Icon name="plus" className="h-5 w-5" />
                Add home
              </button>
            </form>
            <div className="mt-6 rounded-xl border-2 border-red-100 bg-red-50/50 p-4">
              <p className="text-base font-semibold text-red-800">Remove this home for good</p>
              <p className={`${hint} mb-3`}>All its photos, payments, papers and messages go too. This cannot be undone.</p>
              <ConfirmDeleteButton
                onDelete={deleteHome.bind(null, id)}
                label="Delete this home"
                confirmText={`Delete ${home.title} with all its photos, payments, papers and messages? This cannot be undone.`}
              />
            </div>
          </More>
        </Card>
      </div>
    </div>
  );
}
