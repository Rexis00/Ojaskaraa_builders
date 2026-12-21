"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createUpdate, setUpdatePublished } from "@/app/admin/(protected)/clients/actions";
import { whatsappHref } from "@/lib/phone";
import { shrinkPhoto } from "./shrinkPhoto";
import { field, labelText, primary, quiet } from "./styles";

type Pick = { file: File; preview: string };

/** Posts one progress update. It stays hidden from the client until every photo has arrived. */
export function UpdateComposer({
  homeId,
  stages,
  client,
  today,
}: {
  homeId: string;
  stages: { id: string; name: string; status: string }[];
  client: { name: string; phone: string | null };
  today: string;
}) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const picks = useRef<Pick[]>([]);
  // The saved update and how many of its photos have arrived, so a failed upload can carry on.
  const saved = useRef<{ id: string; sent: number } | null>(null);
  const [photos, setPhotos] = useState<Pick[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [posted, setPosted] = useState<string | null>(null);

  const change = (next: Pick[]) => {
    picks.current = next;
    setPhotos(next);
  };
  useEffect(() => () => picks.current.forEach((p) => URL.revokeObjectURL(p.preview)), []);

  async function submit() {
    setError(null);
    setPosted(null);
    const data = new FormData(form.current!);
    const title = String(data.get("title"));
    try {
      if (!saved.current) {
        setBusy("Saving…");
        const result = await createUpdate(homeId, data);
        if (!result.ok) throw new Error(result.error);
        saved.current = { id: result.id, sent: 0 };
      }
      const update = saved.current;
      while (update.sent < photos.length) {
        setBusy(`Sending photo ${update.sent + 1} of ${photos.length}…`);
        const { full, thumb } = await shrinkPhoto(photos[update.sent].file);
        const body = new FormData();
        body.set("updateId", update.id);
        body.set("order", String(update.sent));
        body.set("width", String(full.width));
        body.set("height", String(full.height));
        body.set("photo", full.blob, "photo.jpg");
        body.set("thumb", thumb.blob, "thumb.jpg");
        const res = await fetch("/api/admin/home-photo", { method: "POST", body });
        if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? "A photo did not upload.");
        update.sent++;
      }
      await setUpdatePublished(homeId, update.id, true);
      saved.current = null;
      photos.forEach((p) => URL.revokeObjectURL(p.preview));
      change([]);
      form.current?.reset();
      setPosted(title);
      router.refresh();
    } catch (e) {
      const reason = e instanceof Error && e.message !== "Failed to fetch" ? e.message : "The connection dropped.";
      setError(saved.current ? `${reason} Nothing is lost: press the button again to carry on.` : reason);
    } finally {
      setBusy(null);
    }
  }

  return (
    <form
      ref={form}
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!busy) submit();
      }}
    >
      <label className={`${labelText} sm:col-span-2`}>
        What was done
        <input name="title" required maxLength={120} placeholder="Example: Ground floor slab poured" className={field} />
      </label>
      <label className={labelText}>
        Stage
        <select name="stageId" defaultValue={stages.find((s) => s.status === "doing")?.id ?? ""} className={field}>
          <option value="">No stage</option>
          {stages.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>
      <label className={labelText}>
        Date
        <input name="date" type="date" defaultValue={today} className={field} />
      </label>
      <label className={`${labelText} sm:col-span-2`}>
        A few words (optional)
        <textarea name="body" rows={3} maxLength={3000} placeholder="What happens next, or anything the family should know" className={field} />
      </label>
      <label className={`${labelText} sm:col-span-2`}>
        Video link (optional)
        <input name="videoUrl" type="url" placeholder="https://" className={field} />
      </label>

      <div className="sm:col-span-2">
        <label className={`${quiet} min-h-11 w-full cursor-pointer border-dashed focus-within:border-gold-400 sm:w-auto sm:px-5`}>
          Add photos
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            disabled={!!busy}
            onChange={(e) => {
              const files = Array.from(e.target.files ?? []);
              change([...picks.current, ...files.map((file) => ({ file, preview: URL.createObjectURL(file) }))].slice(0, 30));
              e.target.value = "";
            }}
          />
        </label>
        {photos.length > 0 && (
          <ul className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
            {photos.map((p, i) => (
              <li key={p.preview} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.preview} alt={`Photo ${i + 1}`} className="aspect-square w-full rounded object-cover" />
                {!saved.current && !busy && (
                  <button
                    type="button"
                    aria-label={`Remove photo ${i + 1}`}
                    onClick={() => {
                      URL.revokeObjectURL(p.preview);
                      change(photos.filter((x) => x !== p));
                    }}
                    className="absolute right-1 top-1 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-sm"
                  >
                    ✕
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {error && <p role="alert" className="text-sm text-red-300 sm:col-span-2">{error}</p>}
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button disabled={!!busy} className={primary}>
          {busy ?? "Post to the client"}
        </button>
        {posted && (
          <span role="status" className="flex flex-wrap items-center gap-3 text-sm text-emerald-300">
            Posted.
            <button
              type="button"
              className={quiet}
              onClick={() =>
                window.open(
                  whatsappHref(
                    client.phone,
                    `Namaste ${client.name}, there is a new update on your home: ${posted}.\nSee it here: ${window.location.origin}/client`,
                  ),
                  "_blank",
                  "noopener",
                )
              }
            >
              Tell {client.name} on WhatsApp
            </button>
          </span>
        )}
      </div>
    </form>
  );
}
