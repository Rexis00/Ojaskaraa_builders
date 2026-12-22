import { after } from "next/server";
import { prisma } from "./prisma";
import { DAYS_TO_PAY, progressOf } from "./homes";
import { notifyAdmins, notifyClient } from "./push";
import { dayIn, moneyIn } from "@/components/clients/portal/strings";

/**
 * The things the system does by itself, so the owner and site engineers type
 * less and clients are told without anyone remembering to.
 */

const DAY = 86_400_000;

/** Midnight UTC of today's date in Nepal, the form dates are saved in. */
const todayInNepal = () => new Date(`${new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(new Date())}T00:00:00Z`);

const short = (text: string, n = 90) => (text.length > n ? `${text.slice(0, n - 1).trimEnd()}…` : text);

/** Runs after the page has answered, so nobody waits for notifications. */
export function later(job: () => Promise<unknown>) {
  try {
    after(() => job().catch((e) => console.error("Background job failed:", e)));
  } catch {
    // Outside a request (scripts, tests): just run it.
    void job().catch((e) => console.error("Background job failed:", e));
  }
}

/**
 * A stage is finished: payments tied to it become due in DAYS_TO_PAY days, and
 * the client is told. Payments that already have a date are left alone.
 */
async function paymentsFallDue(homeId: string, stageIds: string[]) {
  if (!stageIds.length) return;
  const due = await prisma.homePayment.findMany({
    where: { homeId, stageId: { in: stageIds }, dueDate: null, paidAt: null },
  });
  if (!due.length) return;
  const dueDate = new Date(todayInNepal().getTime() + DAYS_TO_PAY * DAY);
  await prisma.homePayment.updateMany({
    where: { id: { in: due.map((p) => p.id) } },
    data: { dueDate },
  });
  const home = await prisma.home.findUnique({
    where: { id: homeId },
    select: { clientId: true },
  });
  if (!home) return;
  for (const p of due) {
    later(() =>
      notifyClient(home.clientId, (lang) =>
        lang === "ne"
          ? {
              title: "भुक्तानीको समय आयो",
              body: `${p.label}: ${moneyIn(lang, p.amount)}, ${dayIn(lang, dueDate)} भित्र`,
              url: `/client/${homeId}#payments`,
              tag: `pay-${p.id}`,
            }
          : {
              title: "A payment is now due",
              body: `${p.label}: ${moneyIn(lang, p.amount)}, by ${dayIn(lang, dueDate)}`,
              url: `/client/${homeId}#payments`,
              tag: `pay-${p.id}`,
            },
      ),
    );
  }
}

/** The admin marked a stage done by hand. */
export async function stageFinished(homeId: string, stageId: string) {
  await paymentsFallDue(homeId, [stageId]);
}

/**
 * An update became visible to the client. The first time only:
 * - its stage is "In progress" (if it was not done), and every earlier stage is "Done";
 * - payments tied to those finished stages fall due;
 * - the client gets a notification.
 */
export async function updatePublished(homeId: string, updateId: string) {
  const claimed = await prisma.homeUpdate.updateMany({
    where: { id: updateId, homeId, published: true, notifiedAt: null },
    data: { notifiedAt: new Date() },
  });
  if (claimed.count === 0) return; // already told, or hidden again

  const update = await prisma.homeUpdate.findUnique({
    where: { id: updateId },
    include: {
      stage: true,
      _count: { select: { photos: true } },
      home: { select: { clientId: true, title: true } },
    },
  });
  if (!update) return;

  const finished: string[] = [];
  if (update.stage) {
    if (update.stage.status === "todo")
      await prisma.homeStage.update({
        where: { id: update.stage.id },
        data: { status: "doing" },
      });
    const earlier = await prisma.homeStage.findMany({
      where: {
        homeId,
        order: { lt: update.stage.order },
        status: { not: "done" },
      },
    });
    if (earlier.length) {
      await prisma.homeStage.updateMany({
        where: { id: { in: earlier.map((s) => s.id) } },
        data: { status: "done", doneAt: update.date },
      });
      finished.push(...earlier.map((s) => s.id));
    }
  }

  const photos = update._count.photos;
  later(() =>
    notifyClient(update.home.clientId, (lang) =>
      lang === "ne"
        ? {
            title: photos ? `तपाईंको घरका ${photos} नयाँ फोटो` : "तपाईंको घरको नयाँ खबर",
            body: short(update.title),
            url: `/client/${homeId}#updates`,
            tag: `update-${update.id}`,
          }
        : {
            title: photos ? `${photos} new ${photos === 1 ? "photo" : "photos"} of your home` : "News from your home",
            body: short(update.title),
            url: `/client/${homeId}#updates`,
            tag: `update-${update.id}`,
          },
    ),
  );
  await paymentsFallDue(homeId, finished);
}

/** The team answered a client's message. */
export async function teamReplied(homeId: string, body: string) {
  const home = await prisma.home.findUnique({
    where: { id: homeId },
    select: { clientId: true },
  });
  if (!home) return;
  later(() =>
    notifyClient(home.clientId, (lang) => ({
      title: lang === "ne" ? "Ojaskaraa Builders ले जवाफ दिनुभयो" : "Ojaskaraa Builders replied",
      body: short(body),
      url: `/client/${homeId}#messages`,
      tag: `reply-${homeId}`,
    })),
  );
}

/** A client wrote to the team. */
export function clientWrote(homeId: string, clientName: string, body: string) {
  later(() =>
    notifyAdmins({
      title: `${clientName} sent a message`,
      body: short(body),
      url: `/admin/clients/${homeId}#messages`,
      tag: `msg-${homeId}`,
    }),
  );
}

/** Someone filled in the contact form on the website. */
export function newEnquiry(name: string, message: string) {
  later(() =>
    notifyAdmins({
      title: `New enquiry from ${short(name, 40)}`,
      body: short(message),
      url: "/admin/enquiries",
      tag: "enquiry",
    }),
  );
}

/** "Your home is 45% done. Now: Roof slab." for the weekly note. */
export function weeklyNote(lang: "en" | "ne", homeId: string, title: string, stages: { name: string; status: string }[]) {
  const p = progressOf(stages);
  const now = stages
    .filter((s) => s.status === "doing")
    .map((s) => s.name)
    .join(", ");
  return lang === "ne"
    ? {
        title: `${title}: ${p.bar}% काम सकियो`,
        body: now ? `अहिले: ${now}। नयाँ फोटो हेर्न थिच्नुहोस्।` : "नयाँ फोटो र खबर हेर्न थिच्नुहोस्।",
        url: `/client/${homeId}`,
        tag: `week-${homeId}`,
      }
    : {
        title: `${title}: ${p.bar}% done`,
        body: now ? `Now: ${now}. Tap to see the latest photos.` : "Tap to see the latest photos and news.",
        url: `/client/${homeId}`,
        tag: `week-${homeId}`,
      };
}
