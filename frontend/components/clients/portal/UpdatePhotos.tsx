"use client";

import Image from "next/image";
import { useState } from "react";
import { Lightbox } from "@/components/PhotoGallery";
import { Frame, PHOTO_GRADE } from "@/components/ui/Frame";
import { STRINGS, type Lang } from "./strings";

type HomePhoto = { id: string; width: number; height: number };

const ratioOf = (p: HomePhoto) => Math.min(1.75, Math.max(0.74, p.width / p.height));

/** An update's photos in the house frame: one large, the rest small beneath, all opening full screen. */
export function UpdatePhotos({ photos, alt, priority, lang }: { photos: HomePhoto[]; alt: string; priority?: boolean; lang: Lang }) {
  const t = STRINGS[lang];
  const [open, setOpen] = useState<number | null>(null);
  const [lead, ...rest] = photos;
  const shown = rest.slice(0, 4);
  const more = rest.length - shown.length;

  const picture = (p: HomePhoto, i: number, size: "photo" | "thumb") => (
    <Image
      src={`/api/home-file/${size}/${p.id}`}
      alt={t.photoAlt(alt, i + 1)}
      fill
      unoptimized
      priority={priority && i === 0}
      className={PHOTO_GRADE}
    />
  );

  return (
    <>
      <button type="button" onClick={() => setOpen(0)} aria-label={t.viewPhoto(1, photos.length)} className={`group block w-full cursor-zoom-in rounded-sm outline-none focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-gold-500 ${ratioOf(lead) < 1 ? "max-w-md" : ""}`}>
        <Frame ratio={ratioOf(lead)}>{picture(lead, 0, "photo")}</Frame>
      </button>
      {shown.length > 0 && (
        <div className="mt-3 grid grid-cols-4 gap-2 md:gap-3">
          {shown.map((p, i) => (
            <button key={p.id} type="button" onClick={() => setOpen(i + 1)} aria-label={t.viewPhoto(i + 2, photos.length)} className="group cursor-zoom-in rounded-sm outline-none focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-gold-500">
              <Frame ratio={1} mat="sm">
                {picture(p, i + 1, "thumb")}
                {more > 0 && i === shown.length - 1 && (
                  <span className="absolute inset-0 flex items-center justify-center bg-plum-900/70 text-xl font-bold text-white">+{more}</span>
                )}
              </Frame>
            </button>
          ))}
        </div>
      )}
      {open !== null && (
        <Lightbox
          photos={photos.map((p) => ({ url: `/api/home-file/photo/${p.id}`, type: "image", ratio: ratioOf(p) }))}
          alt={alt}
          start={open}
          unoptimized
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}
