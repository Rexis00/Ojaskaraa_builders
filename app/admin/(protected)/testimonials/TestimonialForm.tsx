"use client";

import { useState } from "react";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { SaveForm } from "@/components/admin/SaveForm";
import { SaveButton } from "@/components/admin/SaveButton";
import { FormField, MediaPreview } from "@/components/admin/AdminUI";
import { Icon, type IconName } from "@/components/simple/Icon";
import { field, hint, label } from "@/components/simple/ui";
import { getYoutubeVideoId } from "@/lib/youtube";

const kindOptions: { value: "review" | "video" | "photo"; label: string; icon: IconName; hint: string }[] = [
  { value: "review", label: "Written review", icon: "chat", hint: "Shows under “Testimonials” as words from the client." },
  { value: "video", label: "Video", icon: "camera", hint: "Shows under “Testimonials” as a YouTube video." },
  { value: "photo", label: "Photo", icon: "photo", hint: "Shows under “Moments” as a photo." },
];

export function TestimonialForm({
  action,
  initial,
  submitLabel = "Save",
}: {
  action: (formData: FormData) => Promise<void>;
  initial?: {
    kind?: string;
    customerName?: string;
    reviewText?: string | null;
    location?: string | null;
    rating?: number | null;
    response?: string | null;
    videoUrl?: string | null;
    thumbnail?: string | null;
  };
  submitLabel?: string;
}) {
  const [kind, setKind] = useState<"review" | "video" | "photo">(
    initial?.kind === "video" || initial?.kind === "photo" ? initial.kind : "review"
  );
  const [videoUrl, setVideoUrl] = useState<string | null>(initial?.videoUrl ?? null);
  const [thumbnail, setThumbnail] = useState<string | null>(initial?.thumbnail ?? null);
  const badLink = !!videoUrl && !getYoutubeVideoId(videoUrl);

  return (
    <SaveForm action={action} className="space-y-5">
      <input type="hidden" name="kind" value={kind} />
      {kind !== "video" && <input type="hidden" name="videoUrl" value="" />}
      <input type="hidden" name="thumbnail" value={kind !== "review" ? thumbnail ?? "" : ""} />

      <div>
        <p className={label}>What are you adding?</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-3" role="group" aria-label="What are you adding?">
          {kindOptions.map((opt) => {
            const on = kind === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={on}
                onClick={() => setKind(opt.value)}
                className={`flex min-h-14 items-center justify-center gap-2 rounded-xl border-2 px-4 text-base font-semibold transition-colors focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-gold-500 ${
                  on ? "border-plum-800 bg-plum-800 text-white" : "border-line bg-white text-plum-900 hover:border-plum-700"
                }`}
              >
                <Icon name={opt.icon} className="h-5 w-5" />
                {opt.label}
              </button>
            );
          })}
        </div>
        <p className={hint}>{kindOptions.find((o) => o.value === kind)?.hint}</p>
      </div>

      <FormField label={kind === "photo" ? "Caption" : "Client's name"} help={kind === "photo" ? "A few words about the photo." : undefined}>
        <input name="customerName" required defaultValue={initial?.customerName} className={field} />
      </FormField>

      {kind === "review" && (
        <FormField label="What the client said">
          <textarea name="reviewText" rows={3} defaultValue={initial?.reviewText ?? ""} className={field} />
        </FormField>
      )}

      {kind !== "photo" && (
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Place" help="Optional.">
            <input name="location" placeholder="e.g. Bharatpur, Chitwan" defaultValue={initial?.location ?? ""} className={field} />
          </FormField>
          <FormField label="Stars" help="Optional.">
            <select name="rating" defaultValue={initial?.rating ? String(initial.rating) : ""} className={field}>
              <option value="">No stars</option>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {"★".repeat(n)} ({n} star{n === 1 ? "" : "s"})
                </option>
              ))}
            </select>
          </FormField>
        </div>
      )}

      {kind === "video" && (
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <FormField label="YouTube link">
              <input
                name="videoUrl"
                required
                inputMode="url"
                value={videoUrl ?? ""}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                aria-invalid={badLink || undefined}
                className={`${field} ${badLink ? "border-red-400 focus:border-red-600" : ""}`}
              />
            </FormField>
            {badLink ? (
              <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-sm font-semibold text-red-700">
                <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                This is not a YouTube link. Open the video on YouTube, press Share, copy the link and paste it here.
              </p>
            ) : (
              <p className={hint}>Open the video on YouTube, press Share, then Copy link, and paste it here.</p>
            )}
          </div>
          <div>
            <p className={label}>Cover photo</p>
            <p className={`${hint} mb-3`}>Optional. Leave empty to use YouTube&rsquo;s own picture.</p>
            <MediaPreview src={thumbnail} wide />
            <MediaUploader section="testimonials" accept="image/*" label={thumbnail ? "Change photo" : "Choose photo"} onUploaded={(r) => setThumbnail(r.url)} />
          </div>
        </div>
      )}

      {kind === "photo" && (
        <div>
          <p className={label}>Photo</p>
          <p className={`${hint} mb-3`}>Press Save after choosing it.</p>
          <MediaPreview src={thumbnail} wide />
          <MediaUploader section="testimonials" accept="image/*" label={thumbnail ? "Change photo" : "Choose photo"} onUploaded={(r) => setThumbnail(r.url)} />
        </div>
      )}

      {kind !== "photo" && (
        <FormField label="Your reply" help="Optional. A short thank-you from your company, shown under the review.">
          <textarea name="response" rows={2} defaultValue={initial?.response ?? ""} className={field} />
        </FormField>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <SaveButton label={submitLabel} />
      </div>
    </SaveForm>
  );
}
