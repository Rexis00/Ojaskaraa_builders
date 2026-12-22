"use client";

import { useState } from "react";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { SaveForm } from "@/components/admin/SaveForm";
import { SaveButton } from "@/components/admin/SaveButton";
import { FormField, MediaPreview } from "@/components/admin/AdminUI";
import { field, hint, label } from "@/components/simple/ui";

export function ConstructionProjectForm({
  action,
  initial,
  submitLabel = "Save",
}: {
  action: (formData: FormData) => Promise<void>;
  initial?: { title?: string; categoryLabel?: string | null; location?: string | null; featuredImage?: string | null };
  submitLabel?: string;
}) {
  const [featuredImage, setFeaturedImage] = useState<string | null>(initial?.featuredImage ?? null);

  return (
    <SaveForm action={action} className="space-y-5">
      <input type="hidden" name="featuredImage" value={featuredImage ?? ""} />

      <FormField label="Site name">
        <input name="title" required defaultValue={initial?.title} placeholder="e.g. Hotel in Sauraha" className={field} />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Type of building" help="A short word, like Warehouse, House or Hotel.">
          <input name="categoryLabel" defaultValue={initial?.categoryLabel ?? ""} placeholder="e.g. Warehouse" className={field} />
        </FormField>
        <FormField label="Place">
          <input name="location" defaultValue={initial?.location ?? ""} placeholder="e.g. Bharatpur, Chitwan" className={field} />
        </FormField>
      </div>

      <div>
        <p className={label}>Main photo</p>
        <p className={`${hint} mb-3`}>The photo people see first. Press Save after choosing it.</p>
        <MediaPreview src={featuredImage} />
        <MediaUploader
          section="construction-projects"
          accept="image/*"
          label={featuredImage ? "Change main photo" : "Choose main photo"}
          onUploaded={(r) => setFeaturedImage(r.url)}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <SaveButton label={submitLabel} />
      </div>
    </SaveForm>
  );
}
