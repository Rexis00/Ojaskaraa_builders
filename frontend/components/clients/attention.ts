import type { IconName } from "@/components/simple/Icon";
import type { Tone } from "@/components/simple/ui";

/**
 * What needs a look on one home, worked out the same way on the list of homes
 * and on the home's own page. Red is wrong, amber needs a look soon, grey is a
 * small thing that is missing.
 */

const DAY = 86_400_000;

export type HomeFacts = {
  id: string;
  finished: boolean;
  targetDate: Date | null;
  /** The newest update the client can see. */
  lastUpdate: Date | null;
  unread: number;
  /** Unpaid payments whose due date has passed. */
  overdue: { amount: number }[];
  client: { name: string; active: boolean; lastSeenAt: Date | null };
  cameras: number;
};

export type Check = {
  key: "update" | "messages" | "payments" | "late" | "signin" | "loginoff" | "finish" | "camera";
  tone: Tone;
  icon: IconName;
  text: string;
  /** Words on the one-tap fix button. */
  fix: string;
  /** Where on the home page the fix is. */
  section: string;
};

/** Days between two moments, counted in whole days. */
export const daysSince = (date: Date, now = Date.now()) => Math.max(0, Math.floor((now - date.getTime()) / DAY));

/** "2026-12-22" for today in Nepal. */
export const kathmanduToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(new Date());

/** The start of today in Nepal, in the same form dates are saved in (midnight UTC of that day). */
export const startOfToday = () => new Date(`${kathmanduToday()}T00:00:00Z`);

export function lastUpdateText(date: Date | null): { text: string; tone: Tone } {
  if (!date) return { text: "No update posted yet", tone: "red" };
  const days = daysSince(date);
  const text = days === 0 ? "Updated today" : days === 1 ? "Updated yesterday" : `Updated ${days} days ago`;
  return { text, tone: days > 14 ? "red" : days > 7 ? "amber" : "green" };
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function checksFor(home: HomeFacts, formatRs: (n: number) => string): Check[] {
  const list: Check[] = [];
  const first = home.client.name.split(" ")[0] || home.client.name;

  if (home.unread > 0) {
    list.push({
      key: "messages",
      tone: "red",
      icon: "chat",
      text: `${first} sent ${plural(home.unread, "message")}. Please reply.`,
      fix: "Reply",
      section: "messages",
    });
  }
  if (home.overdue.length > 0) {
    const sum = home.overdue.reduce((s, p) => s + p.amount, 0);
    list.push({
      key: "payments",
      tone: "red",
      icon: "money",
      text: `${plural(home.overdue.length, "payment")} past the due date (${formatRs(sum)})`,
      fix: "See payments",
      section: "payments",
    });
  }
  if (home.finished) return list;

  if (!home.lastUpdate) {
    list.push({ key: "update", tone: "red", icon: "camera", text: "No update posted yet", fix: "Post photos", section: "update" });
  } else {
    const days = daysSince(home.lastUpdate);
    if (days > 7) {
      list.push({
        key: "update",
        tone: days > 14 ? "red" : "amber",
        icon: "camera",
        text: `No new photos for ${days} days`,
        fix: "Post photos",
        section: "update",
      });
    }
  }
  if (home.targetDate && home.targetDate < startOfToday()) {
    list.push({ key: "late", tone: "red", icon: "clock", text: "The expected finish date has passed", fix: "Change date", section: "details" });
  }
  if (!home.client.active) {
    list.push({ key: "loginoff", tone: "amber", icon: "lock", text: `${first}'s login is switched off`, fix: "Switch on", section: "login" });
  } else if (!home.client.lastSeenAt) {
    list.push({ key: "signin", tone: "amber", icon: "user", text: `${first} has never signed in`, fix: "Send login", section: "login" });
  }
  if (!home.targetDate) {
    list.push({ key: "finish", tone: "grey", icon: "clock", text: "No expected finish date", fix: "Add date", section: "details" });
  }
  if (home.cameras === 0) {
    list.push({ key: "camera", tone: "grey", icon: "camera", text: "No site camera added", fix: "Add camera", section: "cameras" });
  }
  return list;
}

const WEIGHT: Record<Tone, number> = { red: 100, amber: 10, grey: 1, blue: 0, green: 0, plum: 0 };

/** Bigger means it needs the owner sooner. Handed-over homes always go last. */
export const urgency = (home: HomeFacts, checks: Check[]) =>
  home.finished ? -1 : checks.reduce((sum, c) => sum + WEIGHT[c.tone], 0);
