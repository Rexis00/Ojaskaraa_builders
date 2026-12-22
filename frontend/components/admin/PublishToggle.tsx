"use client";

import { useTransition } from "react";
import { Icon } from "@/components/simple/Icon";

/** Shows whether an item is on the website. Tap to show or hide it. */
export function PublishToggle({
  published,
  onToggle,
}: {
  published: boolean;
  onToggle: (next: boolean) => Promise<void>;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(() => onToggle(!published))}
      aria-pressed={published}
      title={published ? "Visitors can see this. Tap to hide it." : "Visitors cannot see this. Tap to show it."}
      className={`inline-flex min-h-11 items-center gap-2 rounded-xl border-2 px-4 text-base font-semibold transition-colors disabled:cursor-wait disabled:opacity-60 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-gold-500 ${
        published
          ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-emerald-500"
          : "border-stone-200 bg-stone-100 text-stone-700 hover:border-stone-400"
      }`}
    >
      {published ? (
        <Icon name="eye" className="h-5 w-5" />
      ) : (
        <span className="relative h-5 w-5" aria-hidden="true">
          <Icon name="eye" className="h-5 w-5" />
          <span className="absolute left-1/2 top-1/2 h-0.5 w-6 -translate-x-1/2 -translate-y-1/2 -rotate-45 rounded bg-current" />
        </span>
      )}
      <span>{pending ? "Changing…" : published ? "On website" : "Hidden"}</span>
    </button>
  );
}
