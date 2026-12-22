"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createUpdate, setUpdatePublished } from "@/app/admin/(protected)/clients/actions";
import { Icon } from "@/components/simple/Icon";
import { Button, Notice } from "@/components/simple/ui";
import { whatsappHref } from "@/lib/phone";
import { shrinkPhoto } from "./shrinkPhoto";
import { field, hint, label } from "./styles";

type Pick = { file: File; preview: string };

/** Quick words for the most common updates, so a site engineer can post with one tap. */
const QUICK = ["Work is going well", "Materials arrived at site", "Slab poured", "Brickwork going on", "Plaster done"];

/**
 * Posts one progress update from a phone at the site: add photos, write one
 * line, press the button. It stays hidden from the client until every photo
 * has arrived, and carries on where it stopped if the connection drops.
 */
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
  const titleInput = useRef<HTMLInputElement>(null);
  const picks = useRef<Pick[]>([]);
  // The saved update and how many of its photos have arrived, so a failed upload can carry on.
  const saved = useRef<{ id: string; sent: number } | null>(null);
  const [photos, setPhotos] = useState<Pick[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [posted, setPosted] = useState<string | null>(null);
  const first = client.name.split(" ")[0] || client.name;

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
        setProgress(0);
        const result = await createUpdate(homeId, data);
        if (!result.ok) throw new Error(result.error);
        saved.current = { id: result.id, sent: 0 };
      }
      const update = saved.current;
      while (update.sent < photos.length) {
        setBusy(`Sending photo ${update.sent + 1} of ${photos.length}…`);
        setProgress(update.sent / photos.length);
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
      setBusy("Showing it to the client…");
      setProgress(1);
      await setUpdatePublished(homeId, update.id, true);
      saved.current = null;
      photos.forEach((p) => URL.revokeObjectURL(p.preview));
      change([]);
      form.current?.reset();
      setPosted(title);
      router.refresh();
    } catch (e) {
      const reason = e instanceof Error && e.message !== "Failed to fetch" ? e.message : "The internet connection dropped.";
      setError(saved.current ? `${reason} Nothing is lost: press the button again to carry on.` : reason);
    } finally {
      setBusy(null);
    }
  }

  const locked = !!busy || !!saved.current;

  return (
    <form
      ref={form}
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (!busy) submit();
      }}
    >
      {/* 1. Photos */}
      <div>
        <p className={label}>
          <span aria-hidden="true" className="mr-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-plum-800 text-sm text-white">1</span>
          Photos from the site
        </p>
        <label
          className={`mt-2 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-[3px] border-dashed px-4 text-center transition-colors focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-2 focus-within:outline-gold-500 ${
            photos.length ? "min-h-24 border-plum-500/40 bg-paper py-4" : "min-h-44 border-plum-500/50 bg-plum-100/50 py-8 hover:border-plum-700 hover:bg-plum-100"
          } ${busy ? "pointer-events-none opacity-60" : ""}`}
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-plum-800 text-white shadow-[0_8px_18px_-10px_rgba(43,29,63,0.8)]">
            <Icon name="camera" className="h-7 w-7" />
          </span>
          <span className="text-xl font-bold text-plum-900">{photos.length ? "Add more photos" : "Add photos"}</span>
          {!photos.length && <span className="text-base text-plum-500">Take new photos or choose from your phone</span>}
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
          <>
            <p className="mt-3 text-base font-semibold text-plum-800">
              {photos.length} {photos.length === 1 ? "photo" : "photos"} ready
            </p>
            <ul className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
              {photos.map((p, i) => (
                <li key={p.preview} className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.preview} alt={`Photo ${i + 1}`} className="aspect-square w-full rounded-xl object-cover ring-1 ring-line" />
                  {!locked && (
                    <button
                      type="button"
                      aria-label={`Remove photo ${i + 1}`}
                      onClick={() => {
                        URL.revokeObjectURL(p.preview);
                        change(photos.filter((x) => x !== p));
                      }}
                      className="absolute right-1.5 top-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-red-700 shadow focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-gold-500"
                    >
                      <Icon name="trash" className="h-5 w-5" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {/* 2. Words */}
      <div className="grid gap-4">
        <label className={label}>
          <span aria-hidden="true" className="mr-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-plum-800 text-sm text-white">2</span>
          What was done today
          <input ref={titleInput} name="title" required maxLength={120} placeholder="Example: Ground floor slab poured" className={field} />
        </label>
        <div className="-mt-1 flex flex-wrap gap-2" aria-label="Quick words">
          {QUICK.map((q) => (
            <button
              key={q}
              type="button"
              disabled={!!busy}
              onClick={() => {
                if (titleInput.current) titleInput.current.value = q;
                titleInput.current?.focus();
              }}
              className="min-h-11 rounded-full border-2 border-line bg-white px-4 text-base text-plum-800 transition-colors hover:border-plum-700 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-gold-500"
            >
              {q}
            </button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={label}>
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
          <label className={label}>
            Date
            <input name="date" type="date" defaultValue={today} className={field} />
          </label>
        </div>
        <label className={label}>
          A few words for the family (you can leave this empty)
          <textarea name="body" rows={3} maxLength={3000} placeholder="What happens next, or anything the family should know" className={field} />
        </label>
        <details className="group rounded-xl border border-line px-4 py-1">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-base font-semibold text-plum-700 [&::-webkit-details-marker]:hidden">
            <Icon name="plus" className="h-5 w-5 transition-transform group-open:rotate-45" />
            Add a video link
          </summary>
          <label className={`${label} pb-3`}>
            Video link
            <input name="videoUrl" type="url" placeholder="https://" className={field} />
            <span className={`${hint} block font-normal`}>A YouTube or Facebook link to a video of the site.</span>
          </label>
        </details>
      </div>

      {error && (
        <Notice tone="red">
          <p>{error}</p>
        </Notice>
      )}

      {/* 3. Send */}
      <div className="grid gap-3">
        <Button kind="gold" icon={busy ? "clock" : "send"} disabled={!!busy} className="w-full !min-h-16 text-xl">
          {busy ?? "Post to the client"}
        </Button>
        {busy && (
          <div className="h-3 overflow-hidden rounded-full bg-plum-100" aria-hidden="true">
            <div className="h-full rounded-full bg-emerald-500 transition-[width] duration-500" style={{ width: `${Math.max(6, progress * 100)}%` }} />
          </div>
        )}
        <p className={`${hint} text-center`}>The client sees it once all the photos have arrived.</p>
      </div>

      {posted && (
        <div className="grid gap-3">
          <Notice tone="green">
            <p className="font-semibold">Posted. {first} can see it now.</p>
            <p className="mt-0.5">Send a short WhatsApp so they know to look.</p>
          </Notice>
          <Button
            type="button"
            kind="whatsapp"
            icon="send"
            className="w-full"
            onClick={() =>
              window.open(
                whatsappHref(client.phone, `Namaste ${client.name}, there is a new update on your home: ${posted}.\nSee it here: ${window.location.origin}/client`),
                "_blank",
                "noopener",
              )
            }
          >
            Tell {client.name} on WhatsApp
          </Button>
        </div>
      )}
    </form>
  );
}
