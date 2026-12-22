import Link from "next/link";
import { Icon, type IconName } from "@/components/simple/Icon";
import { NavIcon, type NavIconKey } from "@/components/admin/NavIcons";

/**
 * Page pieces shared by every admin section, so each page looks and reads the
 * same: a big title with a short plain line under it, a big "+ Add" panel,
 * one white card per item, and a friendly "nothing here yet" box.
 */

/** Big title at the top of a page, with an optional "Back" link and one plain line under it. */
export function PageHeader({
  icon,
  title,
  intro,
  back,
  children,
}: {
  icon?: NavIconKey;
  title: React.ReactNode;
  intro?: React.ReactNode;
  back?: { href: string; label: string };
  children?: React.ReactNode;
}) {
  return (
    <header className="mb-8">
      {back && (
        <Link
          href={back.href}
          className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-xl px-1 text-base font-semibold text-plum-700 hover:text-plum-900 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-gold-500"
        >
          <Icon name="back" className="h-5 w-5" />
          {back.label}
        </Link>
      )}
      <div className="flex items-start gap-4">
        {icon && (
          <span className="mt-1 hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-plum-100 text-plum-800 sm:flex">
            <NavIcon icon={icon} className="h-7 w-7" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="font-serif text-3xl font-semibold leading-tight text-plum-900 sm:text-4xl">{title}</h1>
          {intro && <p className="mt-2 max-w-2xl text-lg leading-relaxed text-plum-500">{intro}</p>}
        </div>
      </div>
      {children && <div className="mt-5">{children}</div>}
    </header>
  );
}

const summaryReset = "list-none [&::-webkit-details-marker]:hidden";

/**
 * A big "+ Add …" button that opens a white panel with the form inside.
 * (SaveForm closes it again by itself once the save is done.)
 */
export function AddPanel({ label, note, children }: { label: string; note?: string; children: React.ReactNode }) {
  return (
    <details className="group mb-8 rounded-2xl border-2 border-dashed border-plum-700/30 bg-white open:border-solid open:border-line open:shadow-[0_10px_30px_-22px_rgba(43,29,63,0.35)]">
      <summary
        className={`${summaryReset} flex min-h-16 cursor-pointer items-center gap-4 rounded-2xl px-5 py-4 text-lg font-bold text-plum-900 hover:bg-plum-100/60 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-gold-500`}
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-plum-800 text-white transition-transform group-open:rotate-45">
          <Icon name="plus" className="h-6 w-6" />
        </span>
        <span className="min-w-0 flex-1">
          {label}
          {note && <span className="mt-0.5 block text-base font-normal text-plum-500">{note}</span>}
        </span>
        <span className="hidden text-base font-semibold text-plum-500 group-open:inline">Close</span>
      </summary>
      <div className="border-t border-line px-5 pb-6 pt-5 sm:px-7">{children}</div>
    </details>
  );
}

/** An "Edit" button inside an item card that opens the item's form. */
export function EditPanel({ label = "Change details", children }: { label?: string; children: React.ReactNode }) {
  return (
    <details className="group mt-4 border-t border-line pt-4">
      <summary
        className={`${summaryReset} inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border-2 border-line bg-white px-4 text-base font-semibold text-plum-900 hover:border-plum-700 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-gold-500 group-open:border-plum-700 group-open:bg-plum-100`}
      >
        <Icon name="pencil" className="h-5 w-5" />
        <span className="group-open:hidden">{label}</span>
        <span className="hidden group-open:inline">Close</span>
      </summary>
      <div className="mt-5">{children}</div>
    </details>
  );
}

/** A small picture of the item (or a soft placeholder when there is none). */
export function Thumb({ src, video, round, size = "md" }: { src?: string | null; video?: boolean; round?: boolean; size?: "sm" | "md" }) {
  const box = `${size === "sm" ? "h-12 w-12" : "h-16 w-16"} shrink-0 ${round ? "rounded-full" : "rounded-xl"} border border-line object-cover`;
  if (!src) {
    return (
      <span className={`${box} flex items-center justify-center bg-paper text-plum-500/60`}>
        <Icon name="photo" className="h-6 w-6" />
      </span>
    );
  }
  if (video) return <video src={src} className={box} muted />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" className={box} />;
}

/** One white card per item: picture, name, a short line, then the buttons. */
export function ItemCard({
  thumb,
  title,
  subtitle,
  tag,
  actions,
  children,
  nested,
}: {
  thumb?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  tag?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
  nested?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border border-line bg-white ${
        nested ? "p-4" : "p-4 shadow-[0_10px_30px_-24px_rgba(43,29,63,0.4)] sm:p-5"
      }`}
    >
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex min-w-[200px] flex-1 items-center gap-4">
          {thumb}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate text-lg font-bold text-plum-900">{title}</p>
              {tag}
            </div>
            {subtitle && <p className="mt-0.5 line-clamp-2 text-base text-plum-500">{subtitle}</p>}
          </div>
        </div>
        {actions && <div className="flex max-w-full flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </div>
  );
}

/** A friendly box for an empty list. */
export function EmptyState({ icon = "photo", children }: { icon?: IconName; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-line bg-white/60 px-6 py-10 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-plum-100 text-plum-700">
        <Icon name={icon} className="h-7 w-7" />
      </span>
      <p className="max-w-md text-lg text-plum-500">{children}</p>
    </div>
  );
}

/** A heading inside a page, for a group of cards. */
export function SectionHeading({ title, note, count }: { title: React.ReactNode; note?: React.ReactNode; count?: number }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-2 border-b-2 border-line pb-3">
      <div>
        <h2 className="text-2xl font-bold text-plum-900">{title}</h2>
        {note && <p className="mt-1 text-base text-plum-500">{note}</p>}
      </div>
      {count !== undefined && (
        <span className="rounded-full bg-plum-100 px-3 py-1 text-sm font-semibold text-plum-800">
          {count} {count === 1 ? "item" : "items"}
        </span>
      )}
    </div>
  );
}

/** A labelled box for a picture or video picker inside a form. */
export function MediaPreview({ src, video, wide }: { src: string | null; video?: boolean; wide?: boolean }) {
  if (!src) return null;
  const cls = `mb-3 rounded-xl border border-line object-cover ${wide ? "h-40 w-full" : video ? "h-32 w-52" : "h-32 w-32"}`;
  if (video) return <video src={src} className={cls} muted controls />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" className={cls} />;
}

/** A labelled box in a form: the word, the input, and an optional one-line help under it. */
export function FormField({ label, help, children, className = "" }: { label: React.ReactNode; help?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-base font-semibold text-plum-900">{label}</span>
      {children}
      {help && <span className="mt-1 block text-sm text-plum-500">{help}</span>}
    </label>
  );
}
