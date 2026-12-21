import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { LiveCamera } from "@/components/clients/portal/LiveCamera";
import { MessageForm, PasswordForm } from "@/components/clients/portal/forms";
import { PortalHeader } from "@/components/clients/portal/PortalHeader";
import { UpdatePhotos } from "@/components/clients/portal/UpdatePhotos";
import { getSessionUser } from "@/lib/auth";
import { getClient } from "@/lib/clientAuth";
import { formatDay, formatRs, progressOf, STAGE_STATUS, type StageStatus } from "@/lib/homes";
import { telHref } from "@/lib/phone";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Your home" };

const FIRST_UPDATES = 6;

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-bone/15 pt-10 md:pt-12">
      <h2 className="font-serif text-3xl">{title}</h2>
      <div className="mt-7">{children}</div>
    </section>
  );
}

export default async function ClientHomePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ all?: string }>;
}) {
  const [{ id }, { all }] = await Promise.all([params, searchParams]);
  const client = await getClient();
  const owned = client ? await prisma.home.count({ where: { id, clientId: client.id } }) : 0;
  // The admin may look at any home; a client only at their own.
  const preview = !owned && !!(await getSessionUser());
  if (!owned && !preview) {
    if (!client) redirect("/client/login");
    notFound();
  }

  const [home, updateCount, settings] = await Promise.all([
    prisma.home.findUnique({
      where: { id },
      include: {
        client: { select: { name: true, username: true, _count: { select: { homes: true } } } },
        stages: { orderBy: { order: "asc" } },
        updates: {
          where: { published: true },
          orderBy: [{ date: "desc" }, { createdAt: "desc" }],
          take: all ? undefined : FIRST_UPDATES,
          include: {
            stage: { select: { name: true } },
            photos: { orderBy: { order: "asc" }, select: { id: true, width: true, height: true } },
          },
        },
        payments: { orderBy: { order: "asc" } },
        documents: { orderBy: { createdAt: "desc" }, select: { id: true, name: true, createdAt: true } },
        cameras: { orderBy: { order: "asc" } },
        messages: { orderBy: { createdAt: "asc" } },
      },
    }),
    prisma.homeUpdate.count({ where: { homeId: id, published: true } }),
    prisma.siteSettings.findUnique({ where: { id: "singleton" }, select: { phone: true } }),
  ]);
  if (!home) notFound();

  if (client && owned && (!client.lastSeenAt || Date.now() - client.lastSeenAt.getTime() > 5 * 60_000)) {
    await prisma.client.update({ where: { id: client.id }, data: { lastSeenAt: new Date() } });
  }

  const progress = progressOf(home.stages);
  const paid = home.payments.filter((p) => p.paidAt).reduce((sum, p) => sum + p.amount, 0);
  const total = home.payments.reduce((sum, p) => sum + p.amount, 0);
  const links = [
    ["#updates", "Updates", true],
    ["#stages", "Stages", home.stages.length > 0],
    ["#camera", "Camera", home.cameras.length > 0],
    ["#payments", "Payments", home.payments.length > 0],
    ["#papers", "Papers", home.documents.length > 0],
    ["#messages", "Messages", true],
  ].filter(([, , show]) => show) as [string, string, boolean][];

  return (
    <>
      <PortalHeader name={home.client.name} preview={preview} />
      <main className="mx-auto max-w-6xl px-5 pb-24">
        <div className="py-12 md:py-16">
          {home.client._count.homes > 1 && !preview && (
            <Link href="/client" className="mb-6 inline-block text-sm text-bone/70 hover:text-gold-200">
              ← Your homes
            </Link>
          )}
          <h1 className="text-balance font-serif text-5xl leading-[1.05] md:text-7xl">{home.title}</h1>
          {home.location && <p className="mt-4 text-gold-200/85">{home.location}</p>}

          <div className="mt-10 max-w-2xl">
            <p className="text-lg text-bone/90">
              {home.finished ? "Your home is complete. Welcome in." : progress.now ? `Now: ${progress.now}` : "Work begins soon."}
            </p>
            <div
              role="progressbar"
              aria-label="Stages done"
              aria-valuemin={0}
              aria-valuemax={progress.total}
              aria-valuenow={progress.done}
              aria-valuetext={`${progress.done} of ${progress.total} stages done`}
              className="mt-5 h-1 bg-bone/15"
            >
              <div className="h-full bg-gradient-to-r from-gold-500 to-gold-200" style={{ width: `${home.finished ? 100 : progress.bar}%` }} />
            </div>
            <div className="mt-4 flex flex-wrap justify-between gap-x-8 gap-y-1 text-sm text-bone/70">
              <span>
                {progress.done} of {progress.total} stages done
              </span>
              {home.targetDate && !home.finished && <span>Expected to finish {formatDay(home.targetDate)}</span>}
            </div>
          </div>
        </div>

        <nav aria-label="On this page" className="no-scrollbar sticky top-0 z-20 -mx-5 flex gap-7 overflow-x-auto border-y border-bone/10 bg-ink-950/95 px-5">
          {links.map(([href, label]) => (
            <a key={href} href={href} className="flex min-h-12 shrink-0 items-center text-sm text-bone/75 transition-colors duration-500 hover:text-gold-200">
              {label}
            </a>
          ))}
        </nav>

        <div className="mt-12 grid gap-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-20">
          <section id="updates" className="min-w-0 scroll-mt-20">
            <h2 className="sr-only">Updates</h2>
            {home.updates.length === 0 ? (
              <p className="max-w-md text-lg leading-relaxed text-bone/70">
                The first photos will appear here as soon as we post them from the site.
              </p>
            ) : (
              <ol className="grid gap-16 md:gap-20">
                {home.updates.map((u, i) => (
                  <li key={u.id}>
                    <article>
                      {u.photos.length > 0 && <UpdatePhotos photos={u.photos} alt={u.title} priority={i === 0} />}
                      <p className={`text-sm text-gold-200/80 ${u.photos.length ? "mt-6" : ""}`}>
                        {[formatDay(u.date), u.stage?.name].filter(Boolean).join(" · ")}
                      </p>
                      <h3 className="mt-2 font-serif text-2xl md:text-3xl">{u.title}</h3>
                      {u.body && <p className="mt-3 max-w-prose whitespace-pre-wrap break-words leading-relaxed text-bone/75">{u.body}</p>}
                      {u.videoUrl && (
                        <a
                          href={u.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 inline-flex min-h-11 items-center text-sm text-gold-200 underline decoration-gold-200/40 underline-offset-4"
                        >
                          Watch the video
                        </a>
                      )}
                    </article>
                  </li>
                ))}
              </ol>
            )}
            {updateCount > home.updates.length && (
              <Link
                href={`/client/${id}?all=1`}
                scroll={false}
                className="mt-14 inline-flex min-h-12 items-center rounded-full border border-bone/25 px-7 text-sm transition-colors duration-500 hover:border-gold-200/70 hover:text-gold-200"
              >
                Show {updateCount - home.updates.length} older {updateCount - home.updates.length === 1 ? "update" : "updates"}
              </Link>
            )}
          </section>

          <div className="grid min-w-0 content-start gap-14">
            {home.stages.length > 0 && (
              <Section id="stages" title="Stages">
                <ol>
                  {home.stages.map((s, i) => (
                    <li key={s.id} className="relative flex gap-5 pb-7 last:pb-0">
                      {i < home.stages.length - 1 && (
                        <span aria-hidden="true" className={`absolute bottom-0 left-[5px] top-4 w-px ${s.status === "done" ? "bg-gold-300/60" : "bg-bone/15"}`} />
                      )}
                      <span
                        aria-hidden="true"
                        className={`relative mt-1.5 h-[11px] w-[11px] shrink-0 rotate-45 border ${
                          s.status === "done" ? "border-gold-200 bg-gold-200" : s.status === "doing" ? "border-gold-200 bg-ink-950" : "border-bone/35 bg-ink-950"
                        }`}
                      />
                      <span>
                        <span className={s.status === "todo" ? "text-bone/65" : "text-bone"}>{s.name}</span>
                        <span className={`mt-1 block text-sm ${s.status === "doing" ? "text-gold-200" : "text-bone/60"}`}>
                          {s.status === "done" && s.doneAt ? `Done, ${formatDay(s.doneAt)}` : STAGE_STATUS[s.status as StageStatus]}
                        </span>
                      </span>
                    </li>
                  ))}
                </ol>
              </Section>
            )}

            {home.cameras.length > 0 && (
              <Section id="camera" title="Site camera">
                <ul className="grid gap-9">
                  {home.cameras.map((c) => (
                    <li key={c.id}>
                      <h3 className="mb-3">{c.name}</h3>
                      {c.kind === "embed" && c.url && <LiveCamera name={c.name} url={c.url} />}
                      {c.note && <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-bone/70">{c.note}</p>}
                      {c.kind === "app" && c.url && (
                        <a
                          href={c.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 inline-flex min-h-12 items-center rounded-full border border-bone/25 px-6 text-sm transition-colors duration-500 hover:border-gold-200/70 hover:text-gold-200"
                        >
                          Open the camera app
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {home.payments.length > 0 && (
              <Section id="payments" title="Payments">
                <p className="text-bone/80">
                  {formatRs(paid)} paid of {formatRs(total)}
                </p>
                <ul className="mt-5 divide-y divide-bone/10">
                  {home.payments.map((p) => (
                    <li key={p.id} className="flex justify-between gap-5 py-4">
                      <span className="min-w-0">
                        {p.label}
                        <span className={`mt-1 block text-sm ${p.paidAt ? "text-bone/60" : "text-gold-200"}`}>
                          {p.paidAt ? `Paid ${formatDay(p.paidAt)}` : p.dueDate ? `Due ${formatDay(p.dueDate)}` : "Not paid yet"}
                        </span>
                      </span>
                      <span className="shrink-0 tabular-nums">{formatRs(p.amount)}</span>
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {home.documents.length > 0 && (
              <Section id="papers" title="Papers">
                <ul className="divide-y divide-bone/10">
                  {home.documents.map((d) => (
                    <li key={d.id}>
                      <a
                        href={`/api/home-file/document/${d.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-h-14 items-center justify-between gap-5 py-3 transition-colors duration-500 hover:text-gold-200"
                      >
                        <span className="min-w-0 break-words">{d.name}</span>
                        <span className="shrink-0 text-sm text-bone/60">{formatDay(d.createdAt)}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            <Section id="messages" title="Ask us anything">
              {home.messages.length > 0 && (
                <ol className="mb-8 grid gap-4">
                  {home.messages.map((m) => (
                    <li key={m.id} className={`border-l-2 pl-4 ${m.from === "team" ? "border-gold-200" : "border-bone/25"}`}>
                      <p className="whitespace-pre-wrap break-words leading-relaxed">{m.body}</p>
                      <p className="mt-1.5 text-sm text-bone/60">
                        {m.from === "team" ? "Ojaskaraa Builders" : "You"} · {formatDay(m.createdAt)}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
              {preview ? <p className="text-sm text-bone/65">The client writes their message here.</p> : <MessageForm homeId={id} />}
              {settings?.phone && (
                <p className="mt-6 text-sm text-bone/70">
                  In a hurry?{" "}
                  <a href={telHref(settings.phone)} className="text-gold-200 underline decoration-gold-200/40 underline-offset-4">
                    Call {settings.phone}
                  </a>
                </p>
              )}
            </Section>

            {!preview && (
              <details className="border-t border-bone/15 pt-6">
                <summary className="min-h-11 cursor-pointer py-2 text-sm text-bone/70 hover:text-gold-200">Change my password</summary>
                <div className="mt-5">
                  <PasswordForm username={home.client.username} />
                </div>
              </details>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
