import webpush from "web-push";
import { prisma } from "./prisma";

/**
 * Phone notifications (Web Push). The website sends a short locked message to
 * the phone's own notification service (Google's, Apple's, Mozilla's or
 * Microsoft's), which shows it on the phone. Without the keys in the
 * environment nothing is sent, and nothing fails.
 */

export type Note = { title: string; body: string; url: string; tag?: string };
type Audience = "admin" | "client";

/** Only the big notification services. A link anywhere else is refused, so nobody can make the server call other places. */
const PUSH_HOSTS = [
  /^fcm\.googleapis\.com$/,
  /^android\.googleapis\.com$/,
  /(^|\.)push\.apple\.com$/,
  /(^|\.)push\.services\.mozilla\.com$/,
  /(^|\.)notify\.windows\.com$/,
];

export function isPushEndpoint(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 1000) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.port && PUSH_HOSTS.some((h) => h.test(url.hostname));
  } catch {
    return false;
  }
}

export const pushPublicKey = () => process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || null;

let configured: boolean | null = null;
function ready() {
  if (configured !== null) return configured;
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  configured = Boolean(pub && priv);
  if (configured) webpush.setVapidDetails(process.env.VAPID_SUBJECT || "https://ojaskaraabuilders.com", pub!, priv!);
  return configured;
}

/** Sends to every device of these people. `note` may depend on the language the device chose. Never throws. */
async function send(audience: Audience, ownerIds: string[] | null, note: (lang: "en" | "ne") => Note | null) {
  try {
    const dryRun = process.env.PUSH_DRY_RUN === "1";
    if (!dryRun && !ready()) return 0;
    const subs = await prisma.pushSubscription.findMany({
      where: { audience, ...(ownerIds ? { ownerId: { in: ownerIds } } : {}) },
    });
    let sent = 0;
    await Promise.allSettled(
      subs.map(async (sub) => {
        const message = note(sub.lang === "ne" ? "ne" : "en");
        if (!message) return;
        if (dryRun) {
          console.log(`[push] ${audience}:${sub.ownerId} ${JSON.stringify(message)}`);
          sent++;
          return;
        }
        try {
          await webpush.sendNotification(
            {
              endpoint: sub.endpoint,
              keys: { p256dh: sub.p256dh, auth: sub.auth },
            },
            JSON.stringify(message),
            { TTL: 60 * 60 * 24, urgency: "normal" },
          );
          sent++;
        } catch (error) {
          const status = (error as { statusCode?: number }).statusCode;
          // The phone turned notifications off or the app was removed.
          if (status === 404 || status === 410) await prisma.pushSubscription.deleteMany({ where: { id: sub.id } });
          else console.error("Notification not sent:", status ?? error);
        }
      }),
    );
    return sent;
  } catch (error) {
    console.error("Notifications failed:", error);
    return 0;
  }
}

/**
 * Business news (client messages, enquiries, the morning summary) goes to the business owner's
 * logins. The main account only gets assistant requests, unless no owner login exists yet.
 */
export async function notifyAdmins(note: Note) {
  const owners = await prisma.adminUser.findMany({ where: { role: "admin" }, select: { id: true } }).catch(() => []);
  return send("admin", owners.length ? owners.map((o) => o.id) : null, () => note);
}
/** Only these admin logins (for example the main account, or the owner who asked). */
export const notifyAdminIds = (ids: string[], note: Note) => (ids.length ? send("admin", ids, () => note) : Promise.resolve(0));
export const notifyClient = (clientId: string, note: (lang: "en" | "ne") => Note | null) => send("client", [clientId], note);
