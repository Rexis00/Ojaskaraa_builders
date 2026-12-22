"use client";

import { useMemo, useState } from "react";
import { SaveForm } from "@/components/admin/SaveForm";
import { SaveButton } from "@/components/admin/SaveButton";
import { FormField } from "@/components/admin/AdminUI";
import { Notice, field } from "@/components/simple/ui";
import { getSocialEmbed } from "@/lib/socialEmbed";

const LINK_HINT: Record<string, string> = {
  INSTAGRAM: "The link to one reel or post, like instagram.com/reel/AbC123xyz/ — not your profile link.",
  FACEBOOK: "The link to one reel, video or post, like facebook.com/reel/1234567890 — not your page link.",
  TIKTOK: "The link to one video, like tiktok.com/@you/video/1234567890, or the short link from Share.",
};

const PLATFORM_NAME: Record<string, string> = { INSTAGRAM: "Instagram", FACEBOOK: "Facebook", TIKTOK: "TikTok" };

export function SocialPostForm({
  action,
  initial,
  submitLabel = "Save",
}: {
  action: (formData: FormData) => Promise<void>;
  initial?: { platform?: string; embedUrl?: string; caption?: string | null; thumbnail?: string | null };
  submitLabel?: string;
}) {
  // No admin UI to change this anymore (see the removed Thumbnail field
  // below) — kept only so editing an existing post doesn't wipe out a
  // thumbnail that was uploaded before that field was removed.
  const thumbnail = initial?.thumbnail ?? null;
  const [platform, setPlatform] = useState((initial?.platform ?? "INSTAGRAM").toUpperCase());
  const [embedUrl, setEmbedUrl] = useState(initial?.embedUrl ?? "");

  // Mirrors exactly what the public page checks before deciding to embed —
  // so what the admin sees here is what a visitor will actually get, instead
  // of finding out only after saving and checking the live site.
  const willEmbed = useMemo(() => {
    if (!embedUrl.trim()) return null;
    if (/vm\.tiktok\.com|vt\.tiktok\.com|fb\.watch/i.test(embedUrl)) return "unknown";
    return getSocialEmbed(platform, embedUrl) ? "yes" : "no";
  }, [platform, embedUrl]);

  return (
    <SaveForm action={action} className="space-y-5">
      <input type="hidden" name="thumbnail" value={thumbnail ?? ""} />

      <div className="grid gap-5 sm:grid-cols-[minmax(0,14rem)_1fr]">
        <FormField label="Which app?">
          <select name="platform" value={platform} onChange={(e) => setPlatform(e.target.value)} className={field}>
            <option value="INSTAGRAM">Instagram</option>
            <option value="FACEBOOK">Facebook</option>
            <option value="TIKTOK">TikTok</option>
          </select>
        </FormField>
        <FormField label="Link to the post" help={LINK_HINT[platform]}>
          <input
            name="embedUrl"
            required
            inputMode="url"
            value={embedUrl}
            onChange={(e) => setEmbedUrl(e.target.value)}
            placeholder="Paste the link here"
            className={field}
          />
        </FormField>
      </div>

      {willEmbed === "yes" && <Notice tone="green">This link is good. It will play right on your website.</Notice>}
      {willEmbed === "unknown" && (
        <Notice tone="blue">This is a short link. We will find the real post when you save, then it should play on your website.</Notice>
      )}
      {willEmbed === "no" && (
        <Notice tone="amber">
          This does not look like a link to one post, reel or video, so it will not play on your website. Visitors will see a picture that
          opens {PLATFORM_NAME[platform] ?? platform} instead.
        </Notice>
      )}

      <FormField label="Caption" help="Optional. A few words shown with the post.">
        <textarea name="caption" rows={2} defaultValue={initial?.caption ?? ""} className={field} />
      </FormField>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <SaveButton label={submitLabel} />
      </div>
    </SaveForm>
  );
}
