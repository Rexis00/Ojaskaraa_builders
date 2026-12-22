"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { addCamera, setPaymentPaid, setStageStatus, setUpdatePublished } from "@/app/admin/(protected)/clients/actions";
import { Icon } from "@/components/simple/Icon";
import { Button, Notice, STAGE_LOOK, TONE } from "@/components/simple/ui";
import { STAGE_STATUS } from "@/lib/homes";
import { field, hint, label } from "./styles";

const SELECT_LOOK: Record<string, string> = {
  done: "border-emerald-300 bg-emerald-50 text-emerald-800",
  doing: "border-amber-300 bg-amber-50 text-amber-900",
  todo: "border-line bg-white text-stone-700",
};

/** One stage: its status in a big, coloured picker with a picture and a word. */
export function StageStatusSelect({ homeId, stage }: { homeId: string; stage: { id: string; name: string; status: string } }) {
  const [pending, start] = useTransition();
  const look = STAGE_LOOK[stage.status] ?? STAGE_LOOK.todo;
  return (
    <div className="relative w-full sm:w-52">
      <span className={`pointer-events-none absolute left-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full ${TONE[look.tone].strong}`}>
        <Icon name={look.icon} className="h-4 w-4" />
      </span>
      <select
        aria-label={`Status of ${stage.name}`}
        value={stage.status}
        disabled={pending}
        onChange={(e) => start(() => setStageStatus(homeId, stage.id, e.target.value))}
        className={`min-h-12 w-full cursor-pointer appearance-none rounded-xl border-2 py-2 pl-12 pr-10 text-base font-semibold outline-none transition-colors [color-scheme:light] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-gold-500 disabled:opacity-60 ${
          SELECT_LOOK[stage.status] ?? SELECT_LOOK.todo
        }`}
      >
        {Object.entries(STAGE_STATUS).map(([value, name]) => (
          <option key={value} value={value}>
            {name}
          </option>
        ))}
      </select>
      <svg viewBox="0 0 24 24" aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth={2}>
        <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

export function PaidButton({ homeId, id, paid }: { homeId: string; id: string; paid: boolean }) {
  const [pending, start] = useTransition();
  return (
    <Button
      type="button"
      small
      kind={paid ? "outline" : "green"}
      icon={paid ? "back" : "check"}
      disabled={pending}
      onClick={() => start(() => setPaymentPaid(homeId, id, !paid))}
    >
      {paid ? "Mark not paid" : "Mark paid"}
    </Button>
  );
}

export function ShowUpdateButton({ homeId, id, published }: { homeId: string; id: string; published: boolean }) {
  const [pending, start] = useTransition();
  return (
    <Button
      type="button"
      small
      kind={published ? "outline" : "green"}
      icon={published ? "lock" : "eye"}
      disabled={pending}
      onClick={() => start(() => setUpdatePublished(homeId, id, !published))}
    >
      {published ? "Hide from client" : "Show to client"}
    </Button>
  );
}

export function DocumentUpload({ homeId }: { homeId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  return (
    <form
      className="grid gap-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const body = new FormData(form);
        body.set("homeId", homeId);
        const file = body.get("file") as File;
        if (file.size > 4 * 1024 * 1024) return setError("This file is too big. Please keep it under 4 MB.");
        setBusy(true);
        setError(null);
        try {
          const res = await fetch("/api/admin/home-document", { method: "POST", body });
          if (!res.ok) return setError((await res.json().catch(() => null))?.error ?? "The file did not upload. Please try again.");
          form.reset();
          setChosen(null);
          router.refresh();
        } catch {
          setError("The internet connection dropped. Please try again.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <label className={label}>
        Name of the paper
        <input name="name" required maxLength={120} placeholder="Example: Approved naksa" className={field} />
      </label>
      <label className="flex min-h-14 cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border-2 border-dashed border-plum-500/40 bg-paper px-4 py-3 text-base font-semibold text-plum-800 transition-colors hover:border-plum-700 focus-within:border-plum-700 focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-2 focus-within:outline-gold-500">
        <Icon name="paper" className="h-6 w-6 shrink-0" />
        <span className="min-w-0 flex-1 truncate">{chosen ?? "Choose the file"}</span>
        <span className="basis-full pl-9 text-sm font-normal text-plum-500 sm:basis-auto sm:pl-0">PDF, JPG or PNG, up to 4 MB</span>
        <input
          name="file"
          type="file"
          required
          accept="application/pdf,image/jpeg,image/png"
          className="sr-only"
          onChange={(e) => setChosen(e.target.files?.[0]?.name ?? null)}
        />
      </label>
      {error && (
        <Notice tone="red">
          <p>{error}</p>
        </Notice>
      )}
      <Button kind="primary" icon="plus" disabled={busy} className="sm:justify-self-start">
        {busy ? "Uploading…" : "Add paper"}
      </Button>
    </form>
  );
}

export function CameraForm({ homeId }: { homeId: string }) {
  const [pending, start] = useTransition();
  const [kind, setKind] = useState("app");
  const [error, setError] = useState<string | null>(null);
  const ref = useRef<HTMLFormElement>(null);
  return (
    <form
      ref={ref}
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        start(async () => {
          const result = await addCamera(homeId, form);
          setError(result.ok ? null : result.error);
          if (result.ok) {
            ref.current?.reset();
            setKind("app");
          }
        });
      }}
    >
      <label className={label}>
        Camera name
        <input name="name" required maxLength={80} placeholder="Example: Front gate" className={field} />
      </label>
      <label className={label}>
        How the client watches
        <select name="kind" value={kind} onChange={(e) => setKind(e.target.value)} className={field}>
          <option value="app">In the camera&rsquo;s own app (safest)</option>
          <option value="embed">On their page, from a web link</option>
        </select>
      </label>
      <label className={label}>
        {kind === "app" ? "Link to the app (you can leave this empty)" : "Web link of the live view"}
        <input name="url" type="url" required={kind === "embed"} placeholder="https://" className={field} />
      </label>
      <label className={label}>
        Steps for the client (you can leave this empty)
        <textarea
          name="note"
          rows={2}
          maxLength={600}
          placeholder="Example: Install Hik-Connect, sign up with your phone number and tell us. We will share the camera with you."
          className={field}
        />
      </label>
      {error && (
        <Notice tone="red">
          <p>{error}</p>
        </Notice>
      )}
      <Button kind="primary" icon="plus" disabled={pending} className="sm:justify-self-start">
        {pending ? "Adding…" : "Add camera"}
      </Button>
      <p className={hint}>
        Share the camera from its own app as &ldquo;live view only&rdquo;, so you can stop it when the home is finished. Never write the
        camera&rsquo;s password here.
      </p>
    </form>
  );
}
