"use client";

import { useState, useTransition } from "react";
import { Icon } from "@/components/simple/Icon";

export type MediaGridItem = {
  id: string;
  url: string;
  mediaType?: "image" | "video";
  alt?: string | null;
};

const iconBtn =
  "flex h-11 w-11 items-center justify-center rounded-xl border-2 border-line bg-white text-plum-800 transition-colors hover:border-plum-700 disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-gold-500";

/** The photos and videos already uploaded, each with big buttons to move, choose as main picture, or delete. */
export function MediaGrid({
  items,
  onDelete,
  onReorder,
  onSetFeatured,
  featuredUrl,
}: {
  items: MediaGridItem[];
  onDelete: (id: string) => Promise<void>;
  onReorder: (id: string, direction: "up" | "down") => Promise<void>;
  onSetFeatured?: (item: MediaGridItem) => Promise<void>;
  featuredUrl?: string | null;
}) {
  const [pending, startTransition] = useTransition();
  const [pendingId, setPendingId] = useState<string | null>(null);

  function run(id: string, action: () => Promise<void>) {
    setPendingId(id);
    startTransition(async () => {
      await action();
      setPendingId(null);
    });
  }

  if (items.length === 0) {
    return (
      <p className="rounded-2xl border-2 border-dashed border-line bg-white/60 px-5 py-6 text-center text-base text-plum-500">
        No photos yet. Use the box above to add some.
      </p>
    );
  }

  return (
    <div>
      <p className="mb-3 text-base text-plum-500">
        {items.length} {items.length === 1 ? "file" : "files"}. The first one shows first on the website.
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map((item, index) => {
          const busy = pending && pendingId === item.id;
          const isFeatured = !!featuredUrl && featuredUrl === item.url;
          return (
            <div
              key={item.id}
              className={`relative overflow-hidden rounded-2xl border-2 bg-white ${isFeatured ? "border-gold-500" : "border-line"} ${
                busy ? "opacity-60" : ""
              }`}
            >
              <div className="relative aspect-square bg-paper">
                {item.mediaType === "video" ? (
                  <video src={item.url} className="h-full w-full object-cover" muted />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.url} alt={item.alt ?? ""} className="h-full w-full object-cover" />
                )}
                <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2.5 py-0.5 text-sm font-bold text-plum-900 shadow-sm">
                  {index + 1}
                </span>
                {item.mediaType === "video" && (
                  <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-sm font-semibold text-plum-900 shadow-sm">
                    <Icon name="camera" className="h-4 w-4" /> Video
                  </span>
                )}
                {isFeatured && (
                  <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-gold-400 px-2.5 py-0.5 text-sm font-bold text-plum-900 shadow-sm">
                    ★ Main photo
                  </span>
                )}
              </div>
              <div className="space-y-2 p-2.5">
                {onSetFeatured && !isFeatured && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => run(item.id, () => onSetFeatured(item))}
                    className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border-2 border-gold-300 bg-gold-100 px-2 text-base font-semibold text-plum-900 hover:border-gold-500 disabled:opacity-50 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-gold-500"
                  >
                    ★ Make main photo
                  </button>
                )}
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      disabled={busy || index === 0}
                      onClick={() => run(item.id, () => onReorder(item.id, "up"))}
                      className={iconBtn}
                      title="Move earlier"
                      aria-label={`Move file ${index + 1} earlier`}
                    >
                      <Icon name="back" className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      disabled={busy || index === items.length - 1}
                      onClick={() => run(item.id, () => onReorder(item.id, "down"))}
                      className={iconBtn}
                      title="Move later"
                      aria-label={`Move file ${index + 1} later`}
                    >
                      <Icon name="arrow" className="h-5 w-5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      if (window.confirm("Delete this photo for good? You cannot get it back.")) {
                        run(item.id, () => onDelete(item.id));
                      }
                    }}
                    className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-red-200 bg-white text-red-700 hover:border-red-500 disabled:opacity-50 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-gold-500"
                    title="Delete"
                    aria-label={`Delete file ${index + 1}`}
                  >
                    <Icon name="trash" className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
