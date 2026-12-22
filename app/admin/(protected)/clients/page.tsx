import Link from "next/link";
import { AppPrompt, ADMIN_APP_TEXT } from "@/components/simple/AppPrompt";
import { pushPublicKey } from "@/lib/push";
import { checksFor, lastUpdateText, startOfToday, urgency, type Check, type HomeFacts } from "@/components/clients/attention";
import { Icon, type IconName } from "@/components/simple/Icon";
import { Badge, Button, ProgressRing, TONE, type Tone } from "@/components/simple/ui";
import { formatDay, formatRs, progressOf } from "@/lib/homes";
import { prisma } from "@/lib/prisma";

type Row = { id: string; title: string };
type Summary = { key: string; tone: Tone; icon: IconName; text: string; section: string; homes: Row[] };

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** One line per kind of problem, across every home, each with a link to the homes it is about. */
function summarise(rows: { home: Row; facts: HomeFacts; checks: Check[] }[]): Summary[] {
  const having = (key: Check["key"]) => rows.filter((r) => r.checks.some((c) => c.key === key));
  const list: Summary[] = [];

  const messages = having("messages");
  const unread = messages.reduce((n, r) => n + r.facts.unread, 0);
  if (unread) {
    list.push({ key: "messages", tone: "red", icon: "chat", text: `${plural(unread, "unanswered message")} from clients`, section: "messages", homes: messages.map((r) => r.home) });
  }
  const payments = having("payments");
  const overdue = payments.reduce((n, r) => n + r.facts.overdue.length, 0);
  if (overdue) {
    list.push({ key: "payments", tone: "red", icon: "money", text: `${plural(overdue, "payment")} past the due date`, section: "payments", homes: payments.map((r) => r.home) });
  }
  const photos = having("update");
  if (photos.length) {
    const red = photos.some((r) => r.checks.some((c) => c.key === "update" && c.tone === "red"));
    list.push({
      key: "update",
      tone: red ? "red" : "amber",
      icon: "camera",
      text: `${plural(photos.length, "home")} without a photo update this week`,
      section: "update",
      homes: photos.map((r) => r.home),
    });
  }
  const late = having("late");
  if (late.length) {
    list.push({ key: "late", tone: "red", icon: "clock", text: `${plural(late.length, "home")} past the expected finish date`, section: "details", homes: late.map((r) => r.home) });
  }
  const signin = having("signin");
  if (signin.length) {
    list.push({
      key: "signin",
      tone: "amber",
      icon: "user",
      text: `${plural(signin.length, "client")} never signed in`,
      section: "login",
      homes: signin.map((r) => r.home),
    });
  }
  return list;
}

function Overall({ checks, finished }: { checks: Check[]; finished: boolean }) {
  if (finished) {
    return (
      <Badge tone="blue" icon="home">
        Handed over
      </Badge>
    );
  }
  if (checks.some((c) => c.tone === "red")) {
    return (
      <Badge tone="red" icon="alert">
        Needs you now
      </Badge>
    );
  }
  if (checks.some((c) => c.tone === "amber")) {
    return (
      <Badge tone="amber" icon="eye">
        Needs a look
      </Badge>
    );
  }
  return (
    <Badge tone="green" icon="check">
      All good
    </Badge>
  );
}

export default async function ClientsPage() {
  const homes = await prisma.home.findMany({
    orderBy: [{ finished: "asc" }, { createdAt: "desc" }],
    include: {
      client: { select: { name: true, active: true, lastSeenAt: true } },
      stages: { orderBy: { order: "asc" }, select: { name: true, status: true } },
      updates: { where: { published: true }, orderBy: [{ date: "desc" }, { createdAt: "desc" }], take: 1, select: { date: true } },
      payments: { where: { paidAt: null, dueDate: { lt: startOfToday() } }, select: { amount: true } },
      _count: { select: { messages: { where: { from: "client", readAt: null } }, cameras: true } },
    },
  });

  const rows = homes
    .map((home) => {
      const facts: HomeFacts = {
        id: home.id,
        finished: home.finished,
        targetDate: home.targetDate,
        lastUpdate: home.updates[0]?.date ?? null,
        unread: home._count.messages,
        overdue: home.payments,
        client: home.client,
        cameras: home._count.cameras,
      };
      const checks = checksFor(facts, formatRs);
      return { home, facts, checks, score: urgency(facts, checks) };
    })
    .sort((a, b) => b.score - a.score);

  const summary = summarise(rows.map((r) => ({ home: { id: r.home.id, title: r.home.title }, facts: r.facts, checks: r.checks })));
  const building = homes.filter((h) => !h.finished).length;
  const handedOver = homes.length - building;

  return (
    <div className="mx-auto max-w-4xl text-plum-900">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-plum-900 sm:text-4xl">Client Homes</h1>
          <p className="mt-2 text-lg text-plum-500">
            {homes.length === 0
              ? "Every home you build, in one place."
              : `${plural(building, "home")} being built${handedOver ? `, ${handedOver} handed over` : ""}.`}
          </p>
        </div>
        <Button href="/admin/clients/new" kind="gold" icon="plus">
          Add a client
        </Button>
      </div>

      <div className="mt-6">
        <AppPrompt audience="admin" publicKey={pushPublicKey()} text={ADMIN_APP_TEXT} />
      </div>

      {homes.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-2xl border-2 border-dashed border-line bg-white px-6 py-14 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-plum-100 text-plum-800">
            <Icon name="home" className="h-8 w-8" />
          </span>
          <p className="mt-4 max-w-md text-lg text-plum-700">No clients yet. Add one and they get their own login to follow their home.</p>
          <Button href="/admin/clients/new" kind="gold" icon="plus" className="mt-6">
            Add a client
          </Button>
        </div>
      ) : (
        <>
          <section aria-labelledby="attention" className="mt-8">
            {summary.length === 0 ? (
              <div className="flex items-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                  <Icon name="check" className="h-6 w-6" />
                </span>
                <div>
                  <h2 id="attention" className="text-lg font-bold text-emerald-800">
                    Everything is on track
                  </h2>
                  <p className="text-base text-emerald-800">No messages waiting, no late payments, and every home has fresh photos.</p>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border-2 border-amber-200 bg-white p-5 sm:p-6">
                <h2 id="attention" className="flex items-center gap-3 text-xl font-bold text-plum-900">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500 text-white">
                    <Icon name="alert" className="h-5 w-5" />
                  </span>
                  Needs your attention
                </h2>
                <ul className="mt-4 grid gap-3">
                  {summary.map((s) => (
                    <li key={s.key} className={`rounded-xl px-4 py-3 ${TONE[s.tone].soft}`}>
                      <p className="flex items-center gap-2.5 text-base font-semibold">
                        <Icon name={s.icon} className="h-5 w-5 shrink-0" />
                        {s.text}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2 pl-7">
                        {s.homes.map((h) => (
                          <Link
                            key={h.id}
                            href={`/admin/clients/${h.id}#${s.section}`}
                            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white px-4 text-base font-semibold text-plum-900 shadow-sm ring-1 ring-black/5 transition hover:ring-plum-700 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-gold-500"
                          >
                            {h.title}
                            <Icon name="arrow" className="h-4 w-4" />
                          </Link>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <ul className="mt-8 grid gap-4" aria-label="All homes">
            {rows.map(({ home, facts, checks }) => {
              const progress = progressOf(home.stages);
              const last = lastUpdateText(facts.lastUpdate);
              const hasCheck = (key: Check["key"]) => checks.some((c) => c.key === key);
              return (
                <li key={home.id}>
                  <Link
                    href={`/admin/clients/${home.id}`}
                    className={`group flex gap-4 rounded-2xl border bg-white p-4 shadow-[0_10px_30px_-22px_rgba(43,29,63,0.35)] transition hover:-translate-y-0.5 hover:border-plum-500 hover:shadow-[0_16px_34px_-22px_rgba(43,29,63,0.45)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-gold-500 sm:gap-6 sm:p-6 ${
                      home.finished ? "border-line opacity-90" : "border-line"
                    }`}
                  >
                    <ProgressRing percent={progress.bar} size={96} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h2 className="text-xl font-bold leading-tight text-plum-900 sm:text-2xl">{home.title}</h2>
                          <p className="mt-1 flex items-center gap-1.5 text-base text-plum-500">
                            <Icon name="user" className="h-4 w-4 shrink-0" />
                            <span className="truncate">{home.client.name}</span>
                          </p>
                        </div>
                        <Overall checks={checks} finished={home.finished} />
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-base">
                        <p className="flex items-center gap-1.5 font-semibold text-plum-800">
                          <Icon name="steps" className="h-5 w-5 shrink-0" />
                          <span>
                            {progress.done} of {progress.total} stages
                          </span>
                        </p>
                        {progress.now && !home.finished && <p className="min-w-0 truncate text-plum-500">Now: {progress.now}</p>}
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {!home.finished && (
                          <Badge tone={last.tone} icon={last.tone === "green" ? "camera" : "clock"}>
                            {last.text}
                          </Badge>
                        )}
                        {facts.unread > 0 && (
                          <Badge tone="red" icon="chat">
                            {facts.unread} new {facts.unread === 1 ? "message" : "messages"}
                          </Badge>
                        )}
                        {hasCheck("payments") && (
                          <Badge tone="red" icon="money">
                            Payment overdue
                          </Badge>
                        )}
                        {hasCheck("late") && (
                          <Badge tone="red" icon="clock">
                            Finish date passed
                          </Badge>
                        )}
                        {hasCheck("signin") && (
                          <Badge tone="amber" icon="user">
                            Never signed in
                          </Badge>
                        )}
                        {hasCheck("loginoff") && (
                          <Badge tone="amber" icon="lock">
                            Login off
                          </Badge>
                        )}
                        {!home.finished && home.targetDate && !hasCheck("late") && (
                          <Badge tone="grey" icon="clock">
                            Finish by {formatDay(home.targetDate)}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Icon name="arrow" className="hidden h-6 w-6 shrink-0 self-center text-plum-500 transition-transform group-hover:translate-x-1 sm:block" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
