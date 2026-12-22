import Link from "next/link";
import { Icon, type IconName } from "@/components/simple/Icon";
import { Button, buttonClass, Card, CardTitle, ProgressRing, STAGE_LOOK, TONE, type Tone } from "@/components/simple/ui";
import { progressOf } from "@/lib/homes";
import { telHref, whatsappHref } from "@/lib/phone";
import { MessageForm, PasswordForm } from "./forms";
import { LiveCamera } from "./LiveCamera";
import { PortalHeader } from "./PortalHeader";
import { dayIn, moneyIn, STRINGS, type Lang, type Strings } from "./strings";
import { UpdatePhotos } from "./UpdatePhotos";
import { AppPrompt } from "@/components/simple/AppPrompt";

/** What the home page needs from the database. */
export type PortalHome = {
  id: string;
  title: string;
  location: string | null;
  targetDate: Date | null;
  finished: boolean;
  client: {
    name: string;
    username: string;
    lastSeenAt: Date | null;
    _count: { homes: number };
  };
  stages: { id: string; name: string; status: string; doneAt: Date | null }[];
  updates: {
    id: string;
    title: string;
    body: string | null;
    date: Date;
    videoUrl: string | null;
    stage: { name: string } | null;
    photos: { id: string; width: number; height: number }[];
  }[];
  payments: {
    id: string;
    label: string;
    amount: number;
    dueDate: Date | null;
    paidAt: Date | null;
    stageId?: string | null;
  }[];
  documents: { id: string; name: string; createdAt: Date }[];
  cameras: {
    id: string;
    name: string;
    kind: string;
    url: string | null;
    note: string | null;
  }[];
  messages: { id: string; from: string; body: string; createdAt: Date }[];
};

/** An unpaid payment due within this many days is shown at the top. */
const DUE_SOON_DAYS = 14;

// Calendar days in Nepal, as "2026-12-22", so a payment due today is not yet late.
const ymd = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kathmandu",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const dayKey = (d: Date) => ymd.format(d);

type PayState = "paid" | "late" | "due" | "open";

/** A state as a pill: colour, picture and words together. */
function Pill({ tone, icon, children }: { tone: Tone; icon: IconName; children: React.ReactNode }) {
  return (
    <span className={`inline-flex max-w-full items-center gap-1.5 rounded-full px-3 py-1 text-base font-semibold ${TONE[tone].soft}`}>
      <Icon name={icon} className="h-[18px] w-[18px] shrink-0" />
      <span className="min-w-0">{children}</span>
    </span>
  );
}

function Fact({ icon, tone, label, value }: { icon: IconName; tone: Tone; label: string; value: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${TONE[tone].soft}`}>
        <Icon name={icon} className="h-5 w-5" />
      </span>
      <span className="min-w-0">
        <span className="block text-base text-plum-500">{label}</span>
        <span className="block break-words font-bold text-plum-900">{value}</span>
      </span>
    </li>
  );
}

/** A camera note as numbered steps: one per line, or one per sentence if it is all on one line. */
function stepsOf(note: string) {
  const lines = note
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const parts = lines.length > 1 ? lines : note.split(/(?<=[.!?।])\s+/);
  return parts.map((p) => p.replace(/^(\d+[.)]|[-*•])\s*/, "").trim()).filter(Boolean);
}

function UpdateText({
  update,
  t,
  lang,
}: {
  update: {
    title: string;
    body: string | null;
    videoUrl: string | null;
    date: Date;
    stage: { name: string } | null;
  };
  t: Strings;
  lang: "ne" | "en";
}) {
  return (
    <>
      <p className="flex items-start gap-2 text-base font-semibold text-plum-500">
        <Icon name="clock" className="mt-[3px] h-[18px] w-[18px] shrink-0" />
        <span className="min-w-0 break-words">{[dayIn(lang, update.date), update.stage?.name].filter(Boolean).join(" · ")}</span>
      </p>
      <h3 className="mt-1.5 break-words text-xl font-bold leading-snug text-plum-900 sm:text-2xl">{update.title}</h3>
      {update.body && <p className="mt-2 whitespace-pre-wrap break-words text-plum-800">{update.body}</p>}
      {update.videoUrl && (
        <Button href={update.videoUrl} kind="outline" icon="eye" small className="mt-4">
          {t.watchVideo}
        </Button>
      )}
    </>
  );
}

const TILE_COLS: Record<number, string> = {
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
  6: "lg:grid-cols-6",
};

/**
 * A client's home, top to bottom: how far along it is and what needs them,
 * the newest photos, big buttons to each part, then each part in its own card.
 */
export function HomePortal({
  home,
  updateCount,
  phone,
  preview,
  lang,
  pushKey = null,
}: {
  home: PortalHome;
  updateCount: number;
  phone: string | null | undefined;
  preview: boolean;
  lang: Lang;
  /** Public key for phone notifications; without it only "Add to my phone" is offered. */
  pushKey?: string | null;
}) {
  const t = STRINGS[lang];
  const id = home.id;
  const day = (d: Date) => dayIn(lang, d);
  const money = (n: number) => moneyIn(lang, n);

  // Where the work is.
  const progress = progressOf(home.stages);
  const percent = home.finished ? 100 : progress.bar;
  const doing = home.stages.filter((s) => s.status === "doing");
  const nextStage = home.stages.find((s) => s.status === "todo");
  const allDone = progress.total > 0 && progress.done === progress.total;
  const nowText = doing.length ? doing.map((s) => s.name).join(", ") : allDone ? t.allStepsDone : t.startsSoon;

  // Money.
  const today = dayKey(new Date());
  const soon = dayKey(new Date(Date.now() + DUE_SOON_DAYS * 86_400_000));
  const payments = home.payments.map((p) => {
    const state: PayState = p.paidAt ? "paid" : p.dueDate ? (dayKey(p.dueDate) < today ? "late" : "due") : "open";
    return { ...p, state };
  });
  const paid = payments.filter((p) => p.state === "paid").reduce((sum, p) => sum + p.amount, 0);
  const total = payments.reduce((sum, p) => sum + p.amount, 0);
  const late = payments.filter((p) => p.state === "late");
  const dueSoon = payments.filter((p) => p.state === "due" && p.dueDate && dayKey(p.dueDate) <= soon);

  // A reply from the team since the client last wrote, and since their last visit.
  const lastFromClient = home.messages.filter((m) => m.from === "client").at(-1)?.createdAt;
  const seenBefore = home.client.lastSeenAt;
  const isNew = (m: { from: string; createdAt: Date }) =>
    m.from === "team" && (!lastFromClient || m.createdAt > lastFromClient) && (!seenBefore || m.createdAt > seenBefore);
  const newReplies = home.messages.filter(isNew).length;

  const attention: {
    tone: Tone;
    icon: IconName;
    title: string;
    detail?: string;
    href: string;
  }[] = [
    ...late.map((p) => ({
      tone: "red" as Tone,
      icon: "alert" as IconName,
      title: `${t.lateShort}: ${money(p.amount)}`,
      detail: `${p.label} · ${t.wasDue(day(p.dueDate!))}`,
      href: "#payments",
    })),
    ...dueSoon.map((p) => ({
      tone: "amber" as Tone,
      icon: "money" as IconName,
      title: `${t.dueShort}: ${money(p.amount)}`,
      detail: `${p.label} · ${t.dueOn(day(p.dueDate!))}`,
      href: "#payments",
    })),
    ...(newReplies
      ? [
          {
            tone: "blue" as Tone,
            icon: "chat" as IconName,
            title: t.newReply,
            href: "#messages",
          },
        ]
      : []),
  ];

  // Updates: the newest at the top, the rest further down.
  const [latest, ...older] = home.updates;
  const hiddenUpdates = updateCount - home.updates.length;

  const tiles: {
    href: string;
    icon: IconName;
    label: string;
    sub?: { tone: Tone; text: string };
  }[] = [
    {
      href: "#updates",
      icon: "photo" as IconName,
      label: t.tilePhotos,
      sub: updateCount ? { tone: "grey" as Tone, text: t.photosCount(updateCount) } : undefined,
      show: true,
    },
    {
      href: "#stages",
      icon: "steps" as IconName,
      label: t.tileSteps,
      sub: {
        tone: "green" as Tone,
        text: t.stepsCount(progress.done, progress.total),
      },
      show: home.stages.length > 0,
    },
    {
      href: "#camera",
      icon: "camera" as IconName,
      label: t.tileCamera,
      sub: { tone: "grey" as Tone, text: t.watchLiveShort },
      show: home.cameras.length > 0,
    },
    {
      href: "#payments",
      icon: "money" as IconName,
      label: t.tilePayments,
      sub: late.length
        ? { tone: "red" as Tone, text: t.lateShort }
        : dueSoon.length
          ? { tone: "amber" as Tone, text: t.dueShort }
          : total > 0 && paid >= total
            ? { tone: "green" as Tone, text: t.allPaid }
            : undefined,
      show: home.payments.length > 0,
    },
    {
      href: "#papers",
      icon: "paper" as IconName,
      label: t.tilePapers,
      sub: { tone: "grey" as Tone, text: t.papersCount(home.documents.length) },
      show: home.documents.length > 0,
    },
    {
      href: "#messages",
      icon: "chat" as IconName,
      label: t.tileAsk,
      sub: newReplies ? { tone: "blue" as Tone, text: t.newMessageShort } : undefined,
      show: true,
    },
  ].filter((tile) => tile.show);

  return (
    <>
      <PortalHeader name={home.client.name} preview={preview} lang={lang} />
      <main className="mx-auto max-w-5xl px-4 pb-20 pt-6 sm:px-6 sm:pt-10">
        {home.client._count.homes > 1 && !preview && (
          <Link href="/client" className={`${buttonClass("outline", true)} mb-6`}>
            <Icon name="back" className="h-5 w-5" />
            <span>{t.yourHomes}</span>
          </Link>
        )}

        {/* Title */}
        <p className="text-plum-500">{t.hello(home.client.name)}</p>
        <h1
          className="mt-1 text-balance break-words text-4xl leading-[1.1] text-plum-900 sm:text-5xl"
          style={{
            fontFamily: "var(--font-serif), var(--font-deva), Georgia, serif",
          }}
        >
          {home.title}
        </h1>
        {home.location && (
          <p className="mt-2 flex items-center gap-2 text-plum-500">
            <Icon name="home" className="h-5 w-5 shrink-0" />
            <span className="min-w-0 break-words">{home.location}</span>
          </p>
        )}
        <div aria-hidden="true" className="mt-4 h-1 w-16 rounded-full bg-gold-metal" />

        {/* At a glance */}
        <Card className="mt-6">
          <div className="grid gap-6 lg:grid-cols-2 lg:gap-10">
            <div>
              <h2 className="text-xl font-bold leading-tight text-plum-900">{t.glanceTitle}</h2>
              <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row sm:items-center">
                <div
                  role="progressbar"
                  aria-label={t.progressLabel}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={percent}
                  aria-valuetext={t.stepsDone(progress.done, progress.total)}
                >
                  <ProgressRing percent={percent} label={t.ringCaption} size={150} />
                </div>
                <div className="w-full min-w-0">
                  <p className={`text-xl font-bold leading-snug ${home.finished ? "text-emerald-700" : "text-plum-900"}`}>
                    {home.finished ? t.complete : t.stepsDone(progress.done, progress.total)}
                  </p>
                  {!home.finished && (
                    <ul className="mt-4 grid gap-3">
                      <Fact icon="clock" tone="amber" label={t.now} value={nowText} />
                      {nextStage && <Fact icon="arrow" tone="grey" label={t.next} value={nextStage.name} />}
                      {home.targetDate && <Fact icon="home" tone="plum" label={t.finishBy} value={day(home.targetDate)} />}
                    </ul>
                  )}
                </div>
              </div>
            </div>

            <div className="border-t border-line pt-5 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
              <h2 className="flex items-center gap-2 text-xl font-bold leading-tight text-plum-900">
                <Icon name="alert" className="h-6 w-6 text-plum-500" />
                {t.attentionTitle}
              </h2>
              {attention.length ? (
                <ul className="mt-4 grid gap-3">
                  {attention.map((a, i) => (
                    <li key={i}>
                      <a
                        href={a.href}
                        className={`flex min-h-14 items-center gap-3 rounded-xl px-4 py-3 font-semibold ring-1 ring-inset ring-black/5 transition-colors hover:brightness-95 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-gold-500 ${TONE[a.tone].soft}`}
                      >
                        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${TONE[a.tone].strong}`}>
                          <Icon name={a.icon} className="h-5 w-5" />
                        </span>
                        <span className="min-w-0 flex-1 break-words">
                          <span className="block font-bold">{a.title}</span>
                          {a.detail && <span className="mt-0.5 block font-medium">{a.detail}</span>}
                        </span>
                        <Icon name="arrow" className="h-5 w-5 shrink-0" />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 flex items-center gap-3 rounded-xl bg-emerald-50 px-4 py-4 font-semibold text-emerald-800">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                    <Icon name="check" className="h-5 w-5" />
                  </span>
                  {t.allGood}
                </p>
              )}
            </div>
          </div>
        </Card>

        {!preview && (
          <div className="mt-6">
            <AppPrompt audience="client" publicKey={pushKey} text={t.app} />
          </div>
        )}

        {/* Latest update */}
        <Card id="updates" className="mt-6">
          <CardTitle icon="photo" title={t.latestTitle} />
          {latest ? (
            <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start lg:gap-8">
              {latest.photos.length > 0 && (
                <div className="min-w-0">
                  <UpdatePhotos photos={latest.photos} alt={latest.title} priority lang={lang} />
                  <p className="mt-3 flex items-center gap-2 text-base text-plum-500">
                    <Icon name="eye" className="h-5 w-5 shrink-0" />
                    {t.tapPhoto}
                  </p>
                </div>
              )}
              <div className={`min-w-0 ${latest.photos.length ? "" : "lg:col-span-2"}`}>
                <UpdateText update={latest} t={t} lang={lang} />
                {older.length > 0 && (
                  <a href="#older" className={`${buttonClass("outline", true)} mt-5 w-full sm:w-auto`}>
                    <Icon name="photo" className="h-5 w-5" />
                    <span>{t.seeOlder(updateCount - 1)}</span>
                  </a>
                )}
              </div>
            </div>
          ) : (
            <p className="flex items-start gap-3 rounded-xl bg-paper p-4 text-plum-800">
              <Icon name="photo" className="mt-0.5 h-6 w-6 shrink-0 text-plum-500" />
              {t.noUpdates}
            </p>
          )}
        </Card>

        {/* Big buttons that jump down the page */}
        <nav aria-label={t.onThisPage} className="mt-6">
          <ul className={`grid grid-cols-2 gap-3 sm:grid-cols-3 ${TILE_COLS[tiles.length] ?? "lg:grid-cols-6"}`}>
            {tiles.map((tile) => (
              <li key={tile.href} className="min-w-0">
                <a
                  href={tile.href}
                  className="flex h-full min-h-[7.5rem] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-line bg-white px-2 py-4 text-center shadow-[0_10px_30px_-24px_rgba(43,29,63,0.4)] transition-colors hover:border-plum-700 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-gold-500"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-plum-100 text-plum-800">
                    <Icon name={tile.icon} className="h-6 w-6" />
                  </span>
                  <span className="text-lg font-bold leading-tight text-plum-900">{tile.label}</span>
                  {tile.sub && (
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-sm font-semibold ${TONE[tile.sub.tone].soft}`}>
                      <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${TONE[tile.sub.tone].dot}`} />
                      {tile.sub.text}
                    </span>
                  )}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Sections. On phones they follow the order of the buttons above; on wide screens, two columns. */}
        <div className="mt-6 grid gap-6 lg:grid-cols-2 lg:items-start">
          <div className="contents lg:grid lg:gap-6">
            {home.stages.length > 0 && (
              <Card id="stages" className="order-1 lg:order-none">
                <CardTitle icon="steps" title={t.stagesTitle} note={t.stagesNote} />
                {(() => {
                  const row = (s: PortalHome["stages"][number], i: number) => {
                    const look = STAGE_LOOK[s.status] ?? STAGE_LOOK.todo;
                    const current = s.status === "doing";
                    return (
                      <li
                        key={s.id}
                        aria-current={current ? "step" : undefined}
                        className={`relative flex items-start gap-3.5 rounded-xl p-3 ${current ? "bg-amber-50 ring-2 ring-amber-400" : ""}`}
                      >
                        {i < home.stages.length - 1 && (
                          <span
                            aria-hidden="true"
                            className={`absolute left-[31px] top-[52px] h-[calc(100%-32px)] w-0.5 ${s.status === "done" ? "bg-emerald-300" : "bg-stone-200"}`}
                          />
                        )}
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                            s.status === "todo" ? "border-2 border-stone-300 bg-white text-stone-600" : TONE[look.tone].strong
                          }`}
                        >
                          {s.status === "todo" ? <span className="text-base font-bold">{i + 1}</span> : <Icon name={look.icon} className="h-5 w-5" />}
                        </span>
                        <div className="min-w-0 flex-1 pt-1">
                          <p className={`break-words font-semibold leading-snug ${s.status === "todo" ? "text-plum-700" : "text-plum-900"}`}>{s.name}</p>
                          <div className="mt-1.5">
                            <Pill tone={look.tone} icon={look.icon}>
                              {s.status === "done" ? (s.doneAt ? t.doneOn(day(s.doneAt)) : t.statusDone) : current ? t.statusDoing : t.statusTodo}
                            </Pill>
                          </div>
                        </div>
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
                            <span className="min-w-0 flex-1">{t.stepsFolded(folded)}</span>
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
                          <ol className="grid gap-2 px-2 pb-2">{home.stages.slice(0, folded).map((s, i) => row(s, i))}</ol>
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
                            <ol className="grid gap-2">{rest.slice(0, cut).map((s, i) => row(s, folded + i))}</ol>
                            {cut < rest.length && (
                              <details className="group mt-2.5 rounded-xl border-2 border-line bg-white">
                                <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 rounded-xl px-4 font-semibold text-plum-700 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-gold-500 [&::-webkit-details-marker]:hidden">
                                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-stone-300 bg-white text-stone-600">
                                    <Icon name="steps" className="h-5 w-5" />
                                  </span>
                                  <span className="min-w-0 flex-1">{t.stepsLater(rest.length - cut)}</span>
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
                                <ol className="grid gap-2 px-2 pb-2">{rest.slice(cut).map((s, i) => row(s, folded + cut + i))}</ol>
                              </details>
                            )}
                          </>
                        );
                      })()}
                    </>
                  );
                })()}
              </Card>
            )}

            {home.cameras.length > 0 && (
              <Card id="camera" className="order-2 lg:order-none">
                <CardTitle icon="camera" title={t.cameraTitle} note={t.cameraNote} />
                <ul className="grid gap-8">
                  {home.cameras.map((c) => {
                    const steps = c.note ? stepsOf(c.note) : [];
                    return (
                      <li key={c.id} className="min-w-0">
                        <h3 className="mb-3 break-words text-lg font-bold text-plum-900">{c.name}</h3>
                        {c.kind === "embed" && c.url && <LiveCamera name={c.name} url={c.url} lang={lang} />}
                        {c.kind === "embed" && c.note && <p className="mt-3 whitespace-pre-wrap break-words text-plum-700">{c.note}</p>}
                        {c.kind === "app" && (
                          <>
                            {steps.length > 0 && (
                              <>
                                <p className="font-semibold text-plum-500">{t.howToWatch}</p>
                                <ol className="mt-3 grid gap-3">
                                  {steps.map((step, i) => (
                                    <li key={i} className="flex items-start gap-3">
                                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-plum-800 text-base font-bold text-white">
                                        {i + 1}
                                      </span>
                                      <span className="min-w-0 break-words pt-1 text-plum-900">{step}</span>
                                    </li>
                                  ))}
                                </ol>
                              </>
                            )}
                            {c.url && (
                              <Button href={c.url} icon="camera" className="mt-5 w-full sm:w-auto">
                                {t.openCameraApp}
                              </Button>
                            )}
                          </>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </Card>
            )}

            {home.documents.length > 0 && (
              <Card id="papers" className="order-4 lg:order-none">
                <CardTitle icon="paper" title={t.papersTitle} note={t.papersNote} />
                <ul className="grid gap-3">
                  {home.documents.map((d) => (
                    <li key={d.id}>
                      <a
                        href={`/api/home-file/document/${d.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-h-16 items-center gap-3 rounded-xl border-2 border-line p-3 transition-colors hover:border-plum-700 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-gold-500"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-plum-100 text-plum-800">
                          <Icon name="paper" className="h-6 w-6" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block break-words font-semibold text-plum-900">{d.name}</span>
                          <span className="block text-base text-plum-500">{day(d.createdAt)}</span>
                        </span>
                        <span className="flex shrink-0 items-center gap-1 font-semibold text-plum-800">
                          <span className="hidden sm:inline">{t.open}</span>
                          <Icon name="arrow" className="h-5 w-5" />
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </div>

          <div className="contents lg:grid lg:gap-6">
            {home.payments.length > 0 && (
              <Card id="payments" className="order-3 lg:order-none">
                <CardTitle icon="money" title={t.paymentsTitle} />
                <div className="rounded-xl bg-paper p-4">
                  <p className="text-lg font-bold text-plum-900">{t.paidOf(money(paid), money(total))}</p>
                  <div
                    role="progressbar"
                    aria-label={t.paymentsTitle}
                    aria-valuemin={0}
                    aria-valuemax={total}
                    aria-valuenow={paid}
                    aria-valuetext={t.paidOf(money(paid), money(total))}
                    className="mt-3 h-4 overflow-hidden rounded-full bg-stone-200"
                  >
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{
                        width: `${total ? Math.round((paid / total) * 100) : 0}%`,
                      }}
                    />
                  </div>
                  {total > paid && <p className="mt-2 text-plum-700">{t.leftToPay(money(total - paid))}</p>}
                </div>
                <ul className="mt-4 grid gap-3">
                  {payments.map((p) => (
                    <li key={p.id} className={`rounded-xl border-2 p-4 ${p.state === "late" ? "border-red-300 bg-red-50/60" : "border-line"}`}>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <p className="min-w-0 break-words font-semibold text-plum-900">{p.label}</p>
                        <p className="text-xl font-bold tabular-nums text-plum-900">{money(p.amount)}</p>
                      </div>
                      <div className="mt-2">
                        {p.state === "paid" && (
                          <Pill tone="green" icon="check">
                            {p.paidAt ? t.paidOn(day(p.paidAt)) : t.paid}
                          </Pill>
                        )}
                        {p.state === "late" && (
                          <Pill tone="red" icon="alert">
                            {t.late(day(p.dueDate!))}
                          </Pill>
                        )}
                        {p.state === "due" && (
                          <Pill tone="amber" icon="clock">
                            {t.dueOn(day(p.dueDate!))}
                          </Pill>
                        )}
                        {p.state === "open" && (
                          <Pill tone="grey" icon="circle">
                            {p.stageId && home.stages.some((s) => s.id === p.stageId)
                              ? t.dueAfterStage(home.stages.find((s) => s.id === p.stageId)!.name)
                              : t.notPaidYet}
                          </Pill>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            <Card id="messages" className="order-5 lg:order-none">
              <CardTitle icon="chat" title={t.messagesTitle} note={t.messagesNote} />
              {home.messages.length > 0 ? (
                <ol className="grid gap-3">
                  {home.messages.map((m) => {
                    const team = m.from === "team";
                    return (
                      <li key={m.id} className={`flex ${team ? "justify-start" : "justify-end"}`}>
                        <div
                          className={`max-w-[88%] rounded-2xl px-4 py-3 ${
                            team ? "rounded-bl-md bg-plum-100 text-plum-900" : "rounded-br-md bg-plum-800 text-white"
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words">{m.body}</p>
                          <p className={`mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm ${team ? "text-plum-500" : "text-white/80"}`}>
                            <span className="font-semibold">{team ? t.brand : t.you}</span>
                            <span>· {day(m.createdAt)}</span>
                            {isNew(m) && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-sky-600 px-2 py-0.5 text-xs font-bold text-white">
                                {t.newBadge}
                              </span>
                            )}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <p className="rounded-xl bg-paper p-4 text-plum-700">{t.noMessages}</p>
              )}
              <div className="mt-5">
                {preview ? (
                  <p className="rounded-xl border-2 border-dashed border-line p-4 text-plum-500">{t.previewNoForm}</p>
                ) : (
                  <MessageForm homeId={id} lang={lang} />
                )}
              </div>
              {phone && (
                <div className="mt-6 border-t border-line pt-5">
                  <p className="font-semibold text-plum-900">{t.inAHurry}</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <Button href={telHref(phone)} kind="outline" icon="phone">
                      {t.callUs}
                    </Button>
                    <Button href={whatsappHref(phone, t.whatsappText(home.title))} kind="whatsapp" icon="chat">
                      {t.whatsappUs}
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          </div>

          {/* Older updates */}
          {older.length > 0 && (
            <Card id="older" className="order-6 lg:order-none lg:col-span-2">
              <CardTitle icon="photo" title={t.olderTitle} />
              <ol className="grid gap-8">
                {older.map((u) => (
                  <li key={u.id} className="border-t border-line pt-8 first:border-t-0 first:pt-0">
                    <article className="grid gap-5 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:items-start md:gap-8">
                      {u.photos.length > 0 && (
                        <div className="min-w-0">
                          <UpdatePhotos photos={u.photos} alt={u.title} lang={lang} />
                        </div>
                      )}
                      <div className={`min-w-0 ${u.photos.length ? "" : "md:col-span-2"}`}>
                        <UpdateText update={u} t={t} lang={lang} />
                      </div>
                    </article>
                  </li>
                ))}
              </ol>
              {hiddenUpdates > 0 && (
                <Link href={`/client/${id}?all=1#older`} className={`${buttonClass("outline")} mt-8 w-full sm:w-auto`}>
                  <Icon name="photo" className="h-6 w-6" />
                  <span>{t.showMore(hiddenUpdates)}</span>
                </Link>
              )}
            </Card>
          )}

          {!preview && (
            <details className="group order-7 rounded-2xl border border-line bg-white lg:order-none lg:col-span-2">
              <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 rounded-2xl px-5 py-3 font-semibold text-plum-800 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-gold-500 [&::-webkit-details-marker]:hidden">
                <Icon name="key" className="h-6 w-6 text-plum-500" />
                {t.changeMyPassword}
                <Icon name="arrow" className="ml-auto h-5 w-5 rotate-90 transition-transform group-open:-rotate-90" />
              </summary>
              <div className="border-t border-line px-5 pb-6 pt-5">
                <PasswordForm username={home.client.username} lang={lang} />
              </div>
            </details>
          )}
        </div>
      </main>
    </>
  );
}
