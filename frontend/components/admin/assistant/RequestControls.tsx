"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteRequest, setRequestStatus } from "@/app/admin/(protected)/assistant/actions";
import { Button, Notice, field, hint, label } from "@/components/simple/ui";

/** The main account's buttons on one request: start it, finish it with a short reply, or clear it away. */
export function RequestControls({ id, status, from }: { id: string; status: string; from: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [finishing, setFinishing] = useState(false);
  const [reply, setReply] = useState("");
  const [error, setError] = useState<string | null>(null);
  const first = from.split(" ")[0] || from;

  const move = (next: "new" | "doing" | "done", text?: string) =>
    start(async () => {
      setError(null);
      const r = await setRequestStatus(id, next, text);
      if (!r.ok) setError(r.error ?? "Could not save.");
      else setFinishing(false);
      router.refresh();
    });

  if (status === "done") {
    return (
      <div className="mt-4 flex flex-wrap gap-3">
        <Button type="button" kind="outline" icon="back" small disabled={pending} onClick={() => move("doing")}>
          Not done yet
        </Button>
        <Button
          type="button"
          kind="danger"
          icon="trash"
          small
          disabled={pending}
          onClick={() => {
            if (window.confirm("Clear this request away for good? Its photos go too.")) start(async () => (await deleteRequest(id), router.refresh()));
          }}
        >
          Clear away
        </Button>
      </div>
    );
  }

  return (
    <div className="mt-4 grid gap-3">
      {error && <Notice tone="red">{error}</Notice>}
      {finishing ? (
        <form
          className="grid gap-3 rounded-xl bg-emerald-50/60 p-4"
          onSubmit={(e) => {
            e.preventDefault();
            move("done", reply);
          }}
        >
          <label className={label}>
            A short note for {first} (if you like)
            <textarea
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              maxLength={1000}
              rows={2}
              placeholder="Example: Posted the 3 photos and marked Foundation done."
              className={field}
            />
            <span className={hint}>{first} gets a notification: “Done ✓” with this note.</span>
          </label>
          <div className="flex flex-wrap gap-3">
            <Button type="submit" kind="green" icon="check" small disabled={pending}>
              {pending ? "Saving…" : "Mark as done"}
            </Button>
            <Button type="button" kind="outline" small disabled={pending} onClick={() => setFinishing(false)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap gap-3">
          {status === "new" && (
            <Button type="button" kind="outline" icon="clock" small disabled={pending} onClick={() => move("doing")}>
              I’m working on it
            </Button>
          )}
          <Button type="button" kind="green" icon="check" small disabled={pending} onClick={() => setFinishing(true)}>
            Done…
          </Button>
        </div>
      )}
    </div>
  );
}
