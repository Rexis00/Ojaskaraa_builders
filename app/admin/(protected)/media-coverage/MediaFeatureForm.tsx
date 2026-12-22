"use client";

import { useState } from "react";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { SaveForm } from "@/components/admin/SaveForm";
import { SaveButton } from "@/components/admin/SaveButton";
import { FormField, MediaPreview } from "@/components/admin/AdminUI";
import { field, hint, label } from "@/components/simple/ui";

const typeOptions = [
  { value: "article", label: "News article" },
  { value: "podcast", label: "Podcast" },
  { value: "interview", label: "Interview" },
  { value: "tv", label: "TV / video feature" },
] as const;

export function MediaFeatureForm({
  action,
  initial,
  submitLabel = "Save",
}: {
  action: (formData: FormData) => Promise<void>;
  initial?: {
    title?: string;
    outlet?: string;
    type?: string;
    url?: string;
    thumbnail?: string | null;
  };
  submitLabel?: string;
}) {
  const [thumbnail, setThumbnail] = useState<string | null>(initial?.thumbnail ?? null);

  return (
    <SaveForm action={action} className="space-y-5">
      <input type="hidden" name="thumbnail" value={thumbnail ?? ""} />

      <FormField label="Headline" help="The title of the story or show.">
        <input name="title" required defaultValue={initial?.title} className={field} />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Newspaper, channel or show">
          <input name="outlet" required placeholder="e.g. Kantipur Daily" defaultValue={initial?.outlet} className={field} />
        </FormField>
        <FormField label="What kind?">
          <select name="type" defaultValue={initial?.type ?? "article"} className={field}>
            {typeOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <FormField label="Link to the story" help="Open the story on your phone or computer, copy the address, and paste it here.">
        <input name="url" required inputMode="url" placeholder="https://..." defaultValue={initial?.url} className={field} />
      </FormField>

      <div>
        <p className={label}>Picture</p>
        <p className={`${hint} mb-3`}>A photo or screenshot from the story. Press Save after choosing it.</p>
        <MediaPreview src={thumbnail} />
        <MediaUploader
          section="media-coverage"
          accept="image/*"
          label={thumbnail ? "Change picture" : "Choose picture"}
          onUploaded={(r) => setThumbnail(r.url)}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <SaveButton label={submitLabel} />
      </div>
    </SaveForm>
  );
}
