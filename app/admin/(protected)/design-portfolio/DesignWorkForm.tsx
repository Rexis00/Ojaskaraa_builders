"use client";

import { useState } from "react";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { SaveForm } from "@/components/admin/SaveForm";
import { SaveButton } from "@/components/admin/SaveButton";
import { FormField, MediaPreview } from "@/components/admin/AdminUI";
import { field, hint, label } from "@/components/simple/ui";

const kindLabels: Record<string, string> = { interior: "Inside", exterior: "Outside" };
const scopeLabels: Record<string, string> = { residential: "homes", commercial: "businesses" };

export function DesignWorkForm({
  action,
  initial,
  submitLabel = "Save",
  lockKindScope = false,
}: {
  action: (formData: FormData) => Promise<void>;
  initial?: { title?: string; kind?: string; scope?: string; roomType?: string | null; description?: string | null; featuredImage?: string | null };
  submitLabel?: string;
  /** When true, kind/scope are fixed (shown as a label, not a dropdown) — used when
   * adding an item directly inside one of the four grouped sections, so it can't
   * accidentally land in a different section than the one it was added from. */
  lockKindScope?: boolean;
}) {
  const [featuredImage, setFeaturedImage] = useState<string | null>(initial?.featuredImage ?? null);
  const kind = initial?.kind ?? "interior";
  const scope = initial?.scope ?? "residential";

  return (
    <SaveForm action={action} className="space-y-5">
      <input type="hidden" name="featuredImage" value={featuredImage ?? ""} />

      <FormField label="Name of this design">
        <input name="title" required defaultValue={initial?.title} placeholder="e.g. Modern living room" className={field} />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-2">
        {lockKindScope ? (
          <div>
            <p className={label}>Group</p>
            <input type="hidden" name="kind" value={kind} />
            <input type="hidden" name="scope" value={scope} />
            <p className="mt-1.5 flex min-h-[3.25rem] items-center rounded-xl border-2 border-line bg-paper px-4 text-lg text-plum-700">
              {kindLabels[kind]} {scopeLabels[scope]}
            </p>
          </div>
        ) : (
          <>
            <FormField label="Inside or outside?">
              <select name="kind" defaultValue={kind} className={field}>
                <option value="interior">Inside (interior)</option>
                <option value="exterior">Outside (exterior)</option>
              </select>
            </FormField>
            <FormField label="Home or business?">
              <select name="scope" defaultValue={scope} className={field}>
                <option value="residential">Home (residential)</option>
                <option value="commercial">Business (commercial)</option>
              </select>
            </FormField>
          </>
        )}
        <FormField label="Room or part" help="For example: Living room, Kitchen, Front view.">
          <input name="roomType" defaultValue={initial?.roomType ?? ""} placeholder="e.g. Living room" className={field} />
        </FormField>
      </div>

      <FormField label="About this design">
        <textarea name="description" rows={3} defaultValue={initial?.description ?? ""} placeholder="A few words visitors will read." className={field} />
      </FormField>

      <div>
        <p className={label}>Main photo</p>
        <p className={`${hint} mb-3`}>The photo people see first. Press Save after choosing it.</p>
        <MediaPreview src={featuredImage} />
        <MediaUploader
          section="design-portfolio"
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
