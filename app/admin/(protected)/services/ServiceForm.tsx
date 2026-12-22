"use client";

import { useState } from "react";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { SaveForm } from "@/components/admin/SaveForm";
import { SaveButton } from "@/components/admin/SaveButton";
import { FormField, MediaPreview } from "@/components/admin/AdminUI";
import { Icon } from "@/components/simple/Icon";
import { field, hint, label } from "@/components/simple/ui";

const choice = (on: boolean) =>
  `inline-flex min-h-12 items-center gap-2 rounded-xl border-2 px-5 text-base font-semibold transition-colors focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-gold-500 ${
    on ? "border-plum-800 bg-plum-800 text-white" : "border-line bg-white text-plum-900 hover:border-plum-700"
  }`;

export function ServiceForm({
  action,
  initial,
  parentOptions,
  submitLabel = "Save",
}: {
  action: (formData: FormData) => Promise<void>;
  initial?: { title?: string; description?: string | null; image?: string | null; mediaType?: string };
  parentOptions?: { id: string; title: string }[];
  submitLabel?: string;
}) {
  const [image, setImage] = useState<string | null>(initial?.image ?? null);
  const [mediaType, setMediaType] = useState<"image" | "video">(
    initial?.mediaType === "video" ? "video" : "image"
  );

  return (
    <SaveForm action={action} className="space-y-5">
      <input type="hidden" name="image" value={image ?? ""} />
      <input type="hidden" name="mediaType" value={mediaType} />

      {parentOptions && (
        <FormField label="Goes under" help="Leave as “Its own service” for a main service. Choose a service to make this a step inside it.">
          <select name="parentId" defaultValue="" className={field}>
            <option value="">Its own service (main)</option>
            {parentOptions.map((p) => (
              <option key={p.id} value={p.id}>
                A step inside: {p.title}
              </option>
            ))}
          </select>
        </FormField>
      )}

      <FormField label="Name">
        <input name="title" required defaultValue={initial?.title} placeholder="e.g. House design" className={field} />
      </FormField>

      <FormField label="Short description">
        <textarea name="description" rows={2} defaultValue={initial?.description ?? ""} placeholder="One or two sentences." className={field} />
      </FormField>

      <div>
        <p className={label}>Photo or video?</p>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Photo or video">
          <button
            type="button"
            aria-pressed={mediaType === "image"}
            onClick={() => {
              setMediaType("image");
              setImage(null);
            }}
            className={choice(mediaType === "image")}
          >
            <Icon name="photo" className="h-5 w-5" />
            Photo
          </button>
          <button
            type="button"
            aria-pressed={mediaType === "video"}
            onClick={() => {
              setMediaType("video");
              setImage(null);
            }}
            className={choice(mediaType === "video")}
          >
            <Icon name="camera" className="h-5 w-5" />
            Video
          </button>
        </div>
        <p className={`${hint} mb-3`}>Changing this removes the current one. Press Save after choosing.</p>

        <MediaPreview src={image} video={mediaType === "video"} />

        <MediaUploader
          section="services"
          accept={mediaType === "video" ? "video/*" : "image/*"}
          label={image ? `Change ${mediaType === "video" ? "video" : "photo"}` : `Choose ${mediaType === "video" ? "video" : "photo"}`}
          onUploaded={(r) => setImage(r.url)}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <SaveButton label={submitLabel} />
      </div>
    </SaveForm>
  );
}
