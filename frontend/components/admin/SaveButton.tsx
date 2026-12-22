"use client";

import { Icon } from "@/components/simple/Icon";
import { buttonClass } from "@/components/simple/ui";
import { useSaveStatus } from "./SaveForm";

/** The big save button: "Save" → "Saving…" → green "Saved ✓", or a red note saying what to do. */
export function SaveButton({ label = "Save" }: { label?: string }) {
  const { pending, saved, error } = useSaveStatus();

  return (
    <>
      <button type="submit" disabled={pending} aria-live="polite" className={buttonClass(saved ? "green" : "primary")}>
        {pending ? (
          <span className="h-5 w-5 animate-spin rounded-full border-[3px] border-white/40 border-t-white" aria-hidden="true" />
        ) : (
          <Icon name="check" className="h-6 w-6" />
        )}
        <span>{pending ? "Saving…" : saved ? "Saved ✓" : label}</span>
      </button>
      {error && (
        <p role="alert" className="flex w-full basis-full items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-base font-medium text-red-700">
          <Icon name="alert" className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </>
  );
}
