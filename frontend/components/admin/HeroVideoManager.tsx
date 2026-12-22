"use client";

import { useTransition } from "react";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { Badge, Card, CardTitle, buttonClass } from "@/components/simple/ui";

export function HeroVideoManager({
  currentUrl,
  onSet,
  onReset,
}: {
  currentUrl: string | null;
  onSet: (url: string) => Promise<void>;
  onReset: () => Promise<void>;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="max-w-2xl space-y-6">
      <Card>
        <CardTitle icon="eye" title="Video on your homepage now" note="This plays behind the first screen of your website." />
        <div className="overflow-hidden rounded-xl border border-line bg-plum-900">
          <video key={currentUrl ?? "default"} src={currentUrl ?? "/video/hero-bg.mp4"} className="w-full" controls muted />
        </div>
        <div className="mt-4">
          {currentUrl ? (
            <Badge tone="green" icon="check">Your own uploaded video</Badge>
          ) : (
            <Badge tone="grey">The standard Ojaskaraa video</Badge>
          )}
        </div>
      </Card>

      <Card>
        <CardTitle icon="camera" title="Change the video" note="Choose a short video (under 1 minute works best). It goes live as soon as it finishes uploading." />
        <MediaUploader
          section="hero"
          accept="video/*"
          label="Choose a new video"
          onUploaded={(result) => startTransition(() => onSet(result.url))}
        />

        {currentUrl && (
          <div className="mt-5 border-t border-line pt-5">
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                if (window.confirm("Go back to the standard Ojaskaraa video?")) {
                  startTransition(() => onReset());
                }
              }}
              className={buttonClass("outline", true)}
            >
              {pending ? "Changing…" : "Go back to the standard video"}
            </button>
          </div>
        )}
      </Card>
    </div>
  );
}
