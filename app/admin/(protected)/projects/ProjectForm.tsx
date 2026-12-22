"use client";

import { useState } from "react";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { SaveForm } from "@/components/admin/SaveForm";
import { SaveButton } from "@/components/admin/SaveButton";
import { FormField, MediaPreview } from "@/components/admin/AdminUI";
import { field, hint, label } from "@/components/simple/ui";

export function ProjectForm({
  action,
  initial,
  submitLabel = "Save",
}: {
  action: (formData: FormData) => Promise<void>;
  initial?: {
    title?: string;
    category?: string | null;
    location?: string | null;
    description?: string | null;
    featuredImage?: string | null;
  };
  submitLabel?: string;
}) {
  const [featuredImage, setFeaturedImage] = useState<string | null>(initial?.featuredImage ?? null);

  return (
    <SaveForm action={action} className="space-y-5">
      <input type="hidden" name="featuredImage" value={featuredImage ?? ""} />

      <FormField label="Project name">
        <input name="title" required defaultValue={initial?.title} placeholder="e.g. Sharma Residence" className={field} />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Type of building" help="Pick from the list or type your own.">
          <input
            name="category"
            list="project-category-options"
            defaultValue={initial?.category ?? ""}
            placeholder="e.g. Residential Building"
            className={field}
          />
          <datalist id="project-category-options">
            <option value="Residential Building" />
            <option value="Commercial Building" />
            <option value="Hotel" />
            <option value="Factory" />
          </datalist>
        </FormField>
        <FormField label="Place">
          <input name="location" defaultValue={initial?.location ?? ""} placeholder="e.g. Bharatpur, Chitwan" className={field} />
        </FormField>
      </div>

      <FormField label="About this project">
        <textarea name="description" rows={3} defaultValue={initial?.description ?? ""} placeholder="A few words visitors will read." className={field} />
      </FormField>

      <div>
        <p className={label}>Main photo</p>
        <p className={`${hint} mb-3`}>The photo people see first. Press Save after choosing it.</p>
        <MediaPreview src={featuredImage} />
        <MediaUploader
          section="projects"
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
