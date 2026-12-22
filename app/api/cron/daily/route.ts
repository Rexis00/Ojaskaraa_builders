import { NextRequest, NextResponse } from "next/server";
import { checksFor, startOfToday, type HomeFacts } from "@/components/clients/attention";
import { dayIn, moneyIn } from "@/components/clients/portal/strings";
import { weeklyNote } from "@/lib/homeAutomation";
import { formatRs } from "@/lib/homes";
import { prisma } from "@/lib/prisma";
import { notifyAdmins, notifyClient } from "@/lib/push";

/**
 * Runs once every morning (see vercel.json; 01:15 UTC is 7:00 in Nepal):
 * 1. the owner's morning summary,
 * 2. payment reminders for clients (3 days before, on the day, 3 and 10 days late),
 * 3. on Sundays, a short progress note for every client whose home is being built.
 * Only Vercel's scheduler can start it: it sends the secret in CRON_SECRET.
 */

const DAY = 86_400_000;
const REMIND_ON = new Map([
  [3, "soon"],
  [0, "today"],
  [-3, "late"],
  [-10, "late"],
] as const);

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Not allowed" }, { status: 401 });
  }

  const today = startOfToday();
  const homes = await prisma.home.findMany({
    include: {
      client: { select: { id: true, name: true, active: true, lastSeenAt: true } },
      stages: { orderBy: { order: "asc" }, select: { name: true, status: true } },
      updates: { where: { published: true }, orderBy: [{ date: "desc" }, { createdAt: "desc" }], take: 1, select: { date: true } },
      payments: { where: { paidAt: null, dueDate: { not: null } } },
      _count: { select: { messages: { where: { from: "client", readAt: null } }, cameras: true } },
    },
  });

  // 1. The owner's morning summary.
  let unread = 0;
  let late = 0;
  let dueToday = 0;
  let noPhotos = 0;
  let pastFinish = 0;
  for (const home of homes) {
    const facts: HomeFacts = {
      id: home.id,
      finished: home.finished,
      targetDate: home.targetDate,
      lastUpdate: home.updates[0]?.date ?? null,
      unread: home._count.messages,
      overdue: home.payments.filter((p) => p.dueDate! < today),
      client: home.client,
      cameras: home._count.cameras,
    };
    const checks = checksFor(facts, formatRs);
    unread += facts.unread;
    late += facts.overdue.length;
    dueToday += home.payments.filter((p) => p.dueDate!.getTime() === today.getTime()).length;
    if (checks.some((c) => c.key === "update")) noPhotos++;
    if (checks.some((c) => c.key === "late")) pastFinish++;
  }
  const lines = [
    unread && `${plural(unread, "client message")} waiting for a reply`,
    late && `${plural(late, "payment")} late`,
    dueToday && `${plural(dueToday, "payment")} due today`,
    noPhotos && `${plural(noPhotos, "home")} without new photos this week`,
    pastFinish && `${plural(pastFinish, "home")} past the finish date`,
  ].filter(Boolean) as string[];
  const building = homes.filter((h) => !h.finished).length;
  const admins = await notifyAdmins({
    title: "Good morning from Ojaskaraa",
    body: lines.length ? lines.join(" · ") : building ? `All ${plural(building, "home")} on track. Nothing is waiting for you.` : "Nothing is waiting for you today.",
    url: "/admin/clients",
    tag: "morning",
  });

  // 2. Payment reminders for clients.
  let reminders = 0;
  for (const home of homes) {
    if (!home.client.active) continue;
    for (const p of home.payments) {
      const days = Math.round((p.dueDate!.getTime() - today.getTime()) / DAY);
      const kind = REMIND_ON.get(days as 3 | 0 | -3 | -10);
      if (!kind) continue;
      reminders += await notifyClient(home.client.id, (lang) => {
        const money = moneyIn(lang, p.amount);
        const date = dayIn(lang, p.dueDate!);
        const url = `/client/${home.id}#payments`;
        const tag = `pay-${p.id}`;
        if (lang === "ne") {
          if (kind === "soon") return { title: "3 दिनमा भुक्तानी गर्नुपर्ने", body: `${p.label}: ${money}, ${date} सम्म`, url, tag };
          if (kind === "today") return { title: "आज भुक्तानी गर्ने दिन", body: `${p.label}: ${money}`, url, tag };
          return { title: "भुक्तानी ढिलो भयो", body: `${p.label}: ${money}, ${date} मा तिर्नुपर्ने थियो`, url, tag };
        }
        if (kind === "soon") return { title: "A payment is due in 3 days", body: `${p.label}: ${money}, by ${date}`, url, tag };
        if (kind === "today") return { title: "A payment is due today", body: `${p.label}: ${money}`, url, tag };
        return { title: "A payment is late", body: `${p.label}: ${money}, was due on ${date}`, url, tag };
      });
    }
  }

  // 3. Sunday progress note.
  let weekly = 0;
  const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "Asia/Kathmandu" }).format(new Date());
  if (weekday === "Sun" || request.nextUrl.searchParams.get("weekly") === "1") {
    for (const home of homes) {
      if (home.finished || !home.client.active || !home.stages.length) continue;
      weekly += await notifyClient(home.client.id, (lang) => weeklyNote(lang, home.id, home.title, home.stages));
    }
  }

  return NextResponse.json({ ok: true, admins, reminders, weekly, summary: lines });
}
