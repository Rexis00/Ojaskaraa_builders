"use client";

import { createContext, useContext, useRef, useState, useTransition } from "react";
import type { FormEvent, ReactNode } from "react";

type SaveStatus = { pending: boolean; saved: boolean; error: string | null };
const SaveContext = createContext<SaveStatus>({ pending: false, saved: false, error: null });

export function useSaveStatus() {
  return useContext(SaveContext);
}

/** Next.js signals a redirect / not-found by throwing; those must pass through untouched. */
function isFrameworkSignal(err: unknown) {
  if (!err || typeof err !== "object" || !("digest" in err)) return false;
  return String((err as { digest?: unknown }).digest ?? "").startsWith("NEXT_");
}

/** A short, plain reason when the server gave one (in production the message is hidden). */
function readableReason(err: unknown) {
  if (!(err instanceof Error)) return null;
  const msg = err.message?.trim();
  if (!msg || msg.length > 90 || /server components|digest|omitted|unexpected/i.test(msg)) return null;
  if (/unauthori[sz]ed/i.test(msg)) return "You have been logged out. Please log in again.";
  return msg.endsWith(".") ? msg : `${msg}.`;
}

/**
 * Drop-in replacement for `<form action={serverAction}>` that gives visible save
 * feedback: the submit button (via `SaveButton`) shows "Saving…" then "Saved ✓",
 * or a red message if it did not work, and the nearest ancestor `<details>`
 * (the "+ Add" / "Change details" panel most admin forms live inside)
 * closes by itself once the save is done.
 */
export function SaveForm({
  action,
  children,
  className,
  resetOnSuccess = false,
}: {
  action: (formData: FormData) => Promise<void>;
  children: ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    setError(null);

    startTransition(async () => {
      try {
        await action(formData);
      } catch (err) {
        if (isFrameworkSignal(err)) throw err;
        const reason = readableReason(err);
        setError(`Not saved. ${reason ?? "Please check the boxes above and try again."} If it keeps happening, refresh the page.`);
        return;
      }

      setSaved(true);
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
      savedTimerRef.current = setTimeout(() => setSaved(false), 2500);

      const details = form.closest("details");
      if (details) details.open = false;

      if (resetOnSuccess) form.reset();
    });
  }

  return (
    <form onSubmit={handleSubmit} className={className}>
      <SaveContext.Provider value={{ pending, saved, error }}>{children}</SaveContext.Provider>
    </form>
  );
}
