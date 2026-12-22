"use client";

import { useState } from "react";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { SaveForm } from "@/components/admin/SaveForm";
import { SaveButton } from "@/components/admin/SaveButton";
import { FormField, MediaPreview } from "@/components/admin/AdminUI";
import { field, hint, label } from "@/components/simple/ui";

export function TeamMemberForm({
  action,
  initial,
  submitLabel = "Save",
}: {
  action: (formData: FormData) => Promise<void>;
  initial?: { name?: string; role?: string; description?: string | null; image?: string | null };
  submitLabel?: string;
}) {
  const [image, setImage] = useState<string | null>(initial?.image ?? null);

  return (
    <SaveForm action={action} className="space-y-5">
      <input type="hidden" name="image" value={image ?? ""} />

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Full name">
          <input name="name" required defaultValue={initial?.name} className={field} />
        </FormField>
        <FormField label="Job title" help="For example: Chairman or Managing Director.">
          <input name="role" defaultValue={initial?.role} className={field} />
        </FormField>
      </div>

      <FormField label="Message" help="A short message from this person to visitors.">
        <textarea name="description" rows={3} defaultValue={initial?.description ?? ""} className={field} />
      </FormField>

      <div>
        <p className={label}>Photo</p>
        <p className={`${hint} mb-3`}>A clear photo of the face. Press Save after choosing it.</p>
        <MediaPreview src={image} />
        <MediaUploader section="team" accept="image/*" label={image ? "Change photo" : "Choose photo"} onUploaded={(r) => setImage(r.url)} />
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <SaveButton label={submitLabel} />
      </div>
    </SaveForm>
  );
}
