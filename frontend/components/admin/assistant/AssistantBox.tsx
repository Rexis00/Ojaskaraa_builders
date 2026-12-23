"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { requestSent, sendRequest } from "@/app/admin/(protected)/assistant/actions";
import { shrinkPhoto } from "@/components/clients/shrinkPhoto";
import { Icon } from "@/components/simple/Icon";
import { Button, Notice, field } from "@/components/simple/ui";

type Pick = { file: File; preview: string };
const MAX_PHOTOS = 10;

/**
 * "Ojaskaraa Assistant": the business owner writes (or speaks, with the phone
 * keyboard's mic) what needs doing, adds photos if any, and sends. If the
 * connection drops halfway, pressing Send again carries on where it stopped.
 */
export function AssistantBox() {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const picks = useRef<Pick[]>([]);
  const saved = useRef<{ id: string; sent: number } | null>(null);
  const [photos, setPhotos] = useState<Pick[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const change = (next: Pick[]) => {
    picks.current = next;
    setPhotos(next);
  };
  useEffect(() => () => picks.current.forEach((p) => URL.revokeObjectURL(p.preview)), []);

  async function submit() {
    setError(null);
    setDone(false);
    try {
      if (!saved.current) {
        setBusy("Sending…");
        const result = await sendRequest(new FormData(form.current!));
        if (!result.ok) throw new Error(result.error);
        saved.current = { id: result.id, sent: 0 };
      }
      const request = saved.current;
      while (request.sent < photos.length) {
        setBusy(`Sending photo ${request.sent + 1} of ${photos.length}…`);
        const { full, thumb } = await shrinkPhoto(photos[request.sent].file);
        const body = new FormData();
        body.set("requestId", request.id);
        body.set("order", String(request.sent));
        body.set("width", String(full.width));
        body.set("height", String(full.height));
        body.set("photo", full.blob, "photo.jpg");
        body.set("thumb", thumb.blob, "thumb.jpg");
        const res = await fetch("/api/admin/assistant-photo", { method: "POST", body });
        if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? "A photo did not send.");
        request.sent++;
      }
      await requestSent(request.id);
      saved.current = null;
      photos.forEach((p) => URL.revokeObjectURL(p.preview));
      change([]);
      form.current?.reset();
      setDone(true);
      router.refresh();
    } catch (e) {
      const reason = e instanceof Error && e.message !== "Failed to fetch" ? e.message : "The internet connection dropped.";
      setError(saved.current ? `${reason} Nothing is lost: press Send again to carry on.` : reason);
    } finally {
      setBusy(null);
    }
  }

  const locked = !!busy || !!saved.current;

  return (
    <section
      aria-labelledby="assistant-title"
      className="rounded-3xl border-2 border-gold-300 bg-white p-5 shadow-[0_18px_44px_-30px_rgba(43,29,63,0.55)] sm:p-7"
    >
      <div className="mb-4 flex items-start gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-plum-800 text-gold-300">
          <Icon name="chat" className="h-7 w-7" />
        </span>
        <div className="min-w-0">
          <h2 id="assistant-title" className="font-serif text-2xl font-semibold text-plum-900 sm:text-3xl">
            Ojaskaraa Assistant
          </h2>
          <p className="mt-1 text-base text-plum-500">Write what needs to be done. Your request goes to the Ojaskaraa team.</p>
        </div>
      </div>

      <form
        ref={form}
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!busy) submit();
        }}
      >
        <label className="block">
          <span className="sr-only">What needs to be done?</span>
          <textarea
            name="body"
            required
            maxLength={4000}
            rows={4}
            readOnly={locked}
            onInput={() => setDone(false)}
            placeholder="Example: Sharma ji ko ghar ma foundation sakiyo, yo photo haalnu. / Add a payment of Rs 5,00,000 for Thapa house."
            className={`${field} min-h-32 resize-y text-lg leading-relaxed`}
          />
          <span className="mt-1.5 flex items-center gap-1.5 text-sm text-plum-500">
            <Icon name="phone" className="h-4 w-4" />
            Nepali or English. On a phone you can tap the keyboard’s mic and speak.
          </span>
        </label>

        {photos.length > 0 && (
          <ul className="flex flex-wrap gap-2.5" aria-label="Photos to send">
            {photos.map((p, i) => (
              <li key={p.preview} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.preview} alt={`Photo ${i + 1}`} className="h-20 w-20 rounded-xl object-cover ring-1 ring-line" />
                {!locked && (
                  <button
                    type="button"
                    aria-label={`Remove photo ${i + 1}`}
                    onClick={() => {
                      URL.revokeObjectURL(p.preview);
                      change(photos.filter((x) => x !== p));
                    }}
                    className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-red-700 shadow ring-1 ring-line focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-gold-500"
                  >
                    <Icon name="trash" className="h-4 w-4" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}

        {error && <Notice tone="red">{error}</Notice>}
        {done && (
          <Notice tone="green">
            <strong>Sent ✓</strong> You will get a notification when it is done. You can see it below under “Your requests”.
          </Notice>
        )}

        <div className="grid gap-3 sm:grid-cols-[auto_1fr]">
          <label
            className={`inline-flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-line bg-white px-5 text-lg font-semibold text-plum-800 transition-colors hover:border-plum-700 focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-2 focus-within:outline-gold-500 ${
              locked || photos.length >= MAX_PHOTOS ? "pointer-events-none opacity-50" : ""
            }`}
          >
            <Icon name="camera" className="h-6 w-6" />
            {photos.length ? "Add more photos" : "Add photos"}
            <input
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              disabled={locked || photos.length >= MAX_PHOTOS}
              onChange={(e) => {
                const files = Array.from(e.target.files ?? []);
                change([...picks.current, ...files.map((file) => ({ file, preview: URL.createObjectURL(file) }))].slice(0, MAX_PHOTOS));
                e.target.value = "";
              }}
            />
          </label>
          <Button type="submit" kind="gold" icon="send" disabled={!!busy}>
            {busy ?? (saved.current ? "Send again" : "Send")}
          </Button>
        </div>
      </form>
    </section>
  );
}
