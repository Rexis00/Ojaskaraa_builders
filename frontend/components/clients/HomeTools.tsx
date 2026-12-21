"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { addCamera, setPaymentPaid, setStageStatus, setUpdatePublished } from "@/app/admin/(protected)/clients/actions";
import { STAGE_STATUS } from "@/lib/homes";
import { field, labelText, primary, quiet } from "./styles";

export function StageStatusSelect({ homeId, stage }: { homeId: string; stage: { id: string; name: string; status: string } }) {
  const [pending, start] = useTransition();
  return (
    <select
      aria-label={`Status of ${stage.name}`}
      value={stage.status}
      disabled={pending}
      onChange={(e) => start(() => setStageStatus(homeId, stage.id, e.target.value))}
      className={`min-h-10 rounded-md border bg-ink-950 px-2 text-sm outline-none focus:border-gold-400 disabled:opacity-50 ${
        stage.status === "done" ? "border-emerald-400/40 text-emerald-300" : stage.status === "doing" ? "border-gold-400/50 text-gold-200" : "border-white/15 text-bone/70"
      }`}
    >
      {Object.entries(STAGE_STATUS).map(([value, name]) => (
        <option key={value} value={value}>
          {name}
        </option>
      ))}
    </select>
  );
}

export function PaidButton({ homeId, id, paid }: { homeId: string; id: string; paid: boolean }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} className={quiet} onClick={() => start(() => setPaymentPaid(homeId, id, !paid))}>
      {paid ? "Mark not paid" : "Mark paid"}
    </button>
  );
}

export function ShowUpdateButton({ homeId, id, published }: { homeId: string; id: string; published: boolean }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} className={quiet} onClick={() => start(() => setUpdatePublished(homeId, id, !published))}>
      {published ? "Hide from client" : "Show to client"}
    </button>
  );
}

export function DocumentUpload({ homeId }: { homeId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <form
      className="grid gap-3"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const body = new FormData(form);
        body.set("homeId", homeId);
        const file = body.get("file") as File;
        if (file.size > 4 * 1024 * 1024) return setError("Please keep files under 4 MB.");
        setBusy(true);
        setError(null);
        try {
          const res = await fetch("/api/admin/home-document", { method: "POST", body });
          if (!res.ok) return setError((await res.json().catch(() => null))?.error ?? "The file did not upload.");
          form.reset();
          router.refresh();
        } catch {
          setError("The connection dropped. Please try again.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <label className={labelText}>
        Name
        <input name="name" required maxLength={120} placeholder="Example: Approved naksa" className={field} />
      </label>
      <label className={labelText}>
        PDF, JPG or PNG, up to 4 MB
        <input name="file" type="file" required accept="application/pdf,image/jpeg,image/png" className={`${field} file:mr-3 file:border-0 file:bg-transparent file:text-gold-200`} />
      </label>
      <button disabled={busy} className={`${primary} justify-self-start`}>
        {busy ? "Uploading…" : "Add paper"}
      </button>
      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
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
      className="grid gap-3 sm:grid-cols-2"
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
      <label className={`${labelText} sm:col-span-2`}>
        Camera name
        <input name="name" required maxLength={80} placeholder="Example: Front gate" className={field} />
      </label>
      <label className={`${labelText} sm:col-span-2`}>
        How the client watches
        <select name="kind" value={kind} onChange={(e) => setKind(e.target.value)} className={field}>
          <option value="app">In the camera&rsquo;s own app (safest)</option>
          <option value="embed">On their page, from a web link</option>
        </select>
      </label>
      <label className={`${labelText} sm:col-span-2`}>
        {kind === "app" ? "Link to the app (optional)" : "Web link of the live view"}
        <input name="url" type="url" required={kind === "embed"} placeholder="https://" className={field} />
      </label>
      <label className={`${labelText} sm:col-span-2`}>
        Steps for the client (optional)
        <textarea
          name="note"
          rows={2}
          maxLength={600}
          placeholder="Example: Install Hik-Connect, sign up with your phone number and tell us. We will share the camera with you."
          className={field}
        />
      </label>
      {error && <p role="alert" className="text-sm text-red-300 sm:col-span-2">{error}</p>}
      <div className="sm:col-span-2">
        <button disabled={pending} className={primary}>
          {pending ? "Adding…" : "Add camera"}
        </button>
        <p className="mt-3 max-w-prose text-xs leading-relaxed text-bone/60">
          Share the camera from its own app with &ldquo;live view only&rdquo;, so you can stop it when the home is finished. Never write the
          camera&rsquo;s password here.
        </p>
      </div>
    </form>
  );
}
