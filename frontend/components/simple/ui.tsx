import Link from "next/link";
import { Icon, type IconName } from "./Icon";

/**
 * The building blocks of the light admin and client portal. Large, clear and
 * friendly: every action is a big button with a picture and a word, and every
 * state has its own colour, picture and word, never colour alone.
 *
 * Page: bg-paper text-plum-900. Cards: white with a soft warm border.
 * Plum is the main colour, gold is for small highlights only.
 */

export const field =
  "mt-1.5 block w-full rounded-xl border-2 border-line bg-white px-4 py-3 text-lg text-plum-900 outline-none transition-colors placeholder:text-plum-500/70 focus:border-plum-700 [color-scheme:light]";
export const label = "block text-base font-semibold text-plum-900";
export const hint = "mt-1 text-sm text-plum-500";

const BUTTON = {
  primary: "bg-plum-800 text-white hover:bg-plum-700 shadow-[0_6px_16px_-8px_rgba(43,29,63,0.6)]",
  gold: "bg-gold-400 text-plum-900 hover:bg-gold-300 shadow-[0_6px_16px_-8px_rgba(179,130,26,0.7)]",
  outline: "border-2 border-line bg-white text-plum-900 hover:border-plum-700",
  green: "bg-emerald-600 text-white hover:bg-emerald-500",
  danger: "border-2 border-red-200 bg-white text-red-700 hover:border-red-500",
  whatsapp: "bg-[#128C4A] text-white hover:bg-[#0f7a40]",
} as const;
export type ButtonKind = keyof typeof BUTTON;

/** Class names for a big button, for elements that can't use <Button>. */
export const buttonClass = (kind: ButtonKind = "primary", small = false) =>
  `inline-flex items-center justify-center gap-2.5 rounded-xl font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-gold-500 ${
    small ? "min-h-11 px-4 text-base" : "min-h-14 px-6 text-lg"
  } ${BUTTON[kind]}`;

export function Button({
  kind = "primary",
  icon,
  small,
  href,
  className = "",
  children,
  ...rest
}: {
  kind?: ButtonKind;
  icon?: IconName;
  small?: boolean;
  href?: string;
  className?: string;
  children: React.ReactNode;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const inner = (
    <>
      {icon && <Icon name={icon} className={small ? "h-5 w-5" : "h-6 w-6"} />}
      <span>{children}</span>
    </>
  );
  const cls = `${buttonClass(kind, small)} ${className}`;
  if (href) {
    const external = /^(https?:|tel:|mailto:)/.test(href);
    return external ? (
      <a href={href} className={cls} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
        {inner}
      </a>
    ) : (
      <Link href={href} className={cls}>
        {inner}
      </Link>
    );
  }
  return (
    <button className={cls} {...rest}>
      {inner}
    </button>
  );
}

export function Card({ className = "", children, id }: { className?: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className={`min-w-0 scroll-mt-24 rounded-2xl border border-line bg-white p-5 shadow-[0_10px_30px_-22px_rgba(43,29,63,0.35)] sm:p-7 ${className}`}>
      {children}
    </section>
  );
}

/** A card's heading: a picture in a soft circle, a title, and an optional short line under it. */
export function CardTitle({ icon, title, note, tone = "plum" }: { icon: IconName; title: React.ReactNode; note?: React.ReactNode; tone?: Tone }) {
  return (
    <div className="mb-5 flex items-start gap-4">
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${TONE[tone].soft}`}>
        <Icon name={icon} className="h-6 w-6" />
      </span>
      <div className="min-w-0 pt-0.5">
        <h2 className="text-xl font-bold leading-tight text-plum-900">{title}</h2>
        {note && <p className="mt-1 text-base text-plum-500">{note}</p>}
      </div>
    </div>
  );
}

export type Tone = "green" | "amber" | "grey" | "red" | "blue" | "plum";
export const TONE: Record<Tone, { soft: string; strong: string; dot: string }> = {
  green: { soft: "bg-emerald-50 text-emerald-700", strong: "bg-emerald-600 text-white", dot: "bg-emerald-500" },
  amber: { soft: "bg-amber-50 text-amber-800", strong: "bg-amber-500 text-white", dot: "bg-amber-500" },
  grey: { soft: "bg-stone-100 text-stone-600", strong: "bg-stone-500 text-white", dot: "bg-stone-400" },
  red: { soft: "bg-red-50 text-red-700", strong: "bg-red-600 text-white", dot: "bg-red-500" },
  blue: { soft: "bg-sky-50 text-sky-800", strong: "bg-sky-600 text-white", dot: "bg-sky-500" },
  plum: { soft: "bg-plum-100 text-plum-800", strong: "bg-plum-800 text-white", dot: "bg-plum-700" },
};

/** A state shown with colour, picture and word together. */
export function Badge({ tone, icon, children }: { tone: Tone; icon?: IconName; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${TONE[tone].soft}`}>
      {icon ? <Icon name={icon} className="h-4 w-4" /> : <span className={`h-2 w-2 rounded-full ${TONE[tone].dot}`} />}
      {children}
    </span>
  );
}

/** Done / In progress / Not started, the same everywhere. */
export const STAGE_LOOK: Record<string, { tone: Tone; icon: IconName }> = {
  done: { tone: "green", icon: "check" },
  doing: { tone: "amber", icon: "clock" },
  todo: { tone: "grey", icon: "circle" },
};

/** A big round progress mark with the number in the middle. */
export function ProgressRing({ percent, label: caption, size = 140 }: { percent: number; label?: React.ReactNode; size?: number }) {
  const r = 52;
  const length = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(100, Math.round(percent)));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#efe9f5" strokeWidth="12" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="url(#ring)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={length}
          strokeDashoffset={length * (1 - p / 100)}
        />
        <defs>
          <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#10b981" />
            <stop offset="1" stopColor="#059669" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-bold text-plum-900">{p}%</span>
        {caption && <span className="mt-0.5 px-3 text-xs font-medium leading-tight text-plum-500">{caption}</span>}
      </div>
    </div>
  );
}

/** A message box: what went well (green), what needs a look (amber), what is wrong (red), or plain information (blue). */
export function Notice({ tone, icon, children }: { tone: Tone; icon?: IconName; children: React.ReactNode }) {
  const pic: IconName = icon ?? (tone === "green" ? "check" : tone === "blue" ? "eye" : "alert");
  return (
    <div role={tone === "red" ? "alert" : "status"} className={`flex items-start gap-3 rounded-xl px-4 py-3.5 text-base ${TONE[tone].soft}`}>
      <Icon name={pic} className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
