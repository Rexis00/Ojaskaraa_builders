/** The usual order of work on a house. Every new home starts with these; the admin can change them. */
export const DEFAULT_STAGES = [
  "Design and naksa approval",
  "Site preparation and layout",
  "Foundation",
  "Ground floor structure",
  "Upper floors and roof",
  "Brickwork and plaster",
  "Plumbing and electrical",
  "Flooring and tiles",
  "Doors, windows and paint",
  "Final checks and handover",
];

/** A payment tied to a stage is due this many days after the stage is finished. */
export const DAYS_TO_PAY = 7;

export const STAGE_STATUS = { todo: "Not started", doing: "In progress", done: "Done" } as const;
export type StageStatus = keyof typeof STAGE_STATUS;

export function progressOf(stages: { name: string; status: string }[]) {
  const done = stages.filter((s) => s.status === "done").length;
  const doing = stages.filter((s) => s.status === "doing");
  return {
    done,
    total: stages.length,
    /** Bar length only: a stage in progress counts as half. Shown to people as "4 of 10 stages". */
    bar: stages.length ? Math.round(((done + doing.length / 2) / stages.length) * 100) : 0,
    now: doing.map((s) => s.name).join(", ") || (done && done === stages.length ? "All stages done" : null),
  };
}

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kathmandu" });
export const formatDay = (d: Date) => day.format(d);

/** 1250000 becomes "Rs. 12,50,000", grouped in lakhs the way it is written in Nepal. */
export const formatRs = (n: number) => `Rs. ${new Intl.NumberFormat("en-IN").format(n)}`;

/**
 * Only links that are safe to hand a client: https, no user name or password
 * inside, and not an address that only works on the site's own network.
 */
export function safeLink(value: string): string | null {
  try {
    const url = new URL(value.trim());
    const local = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|\[)/.test(url.hostname);
    return url.protocol === "https:" && !url.username && !url.password && !local ? url.href : null;
  } catch {
    return null;
  }
}
