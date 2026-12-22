/**
 * Looks for the clients part of the admin. They come from the shared light kit
 * (frontend/components/simple/ui.tsx), so the admin and the client portal match:
 * big, clear and easy to tap on a phone at the site.
 */
import { buttonClass, field as kitField, hint as kitHint, label as kitLabel } from "@/components/simple/ui";

export { buttonClass };
export const field = kitField;
export const label = kitLabel;
export const hint = kitHint;
/** Older name for `label`. */
export const labelText = kitLabel;

export const card = "rounded-2xl border border-line bg-white p-5 shadow-[0_10px_30px_-22px_rgba(43,29,63,0.35)] sm:p-7";
export const primary = buttonClass("primary");
export const gold = buttonClass("gold");
export const quiet = buttonClass("outline", true);
export const danger =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-3 text-base font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-gold-500";

/** A small heading inside a card, above a form such as "Add a payment". */
export const subhead = "mb-3 text-base font-bold text-plum-900";
/** A thin divider between the list in a card and the form under it. */
export const divider = "mt-6 border-t border-line pt-6";
