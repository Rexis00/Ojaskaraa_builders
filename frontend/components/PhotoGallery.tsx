"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Photo } from "@/lib/photos";
import { FramedPhoto, Frame } from "@/components/ui/Frame";
import { hangInRows } from "@/components/ui/hangInRows";
import { Reveal } from "@/components/ui/Reveal";

/**
 * A project's photos: the lead one framed beside the project's text
 * (`children`), the rest hung in rows below, and all of them open full screen.
 */
export function PhotoGallery({ photos, alt, children }: { photos: Photo[]; alt: string; children: React.ReactNode }) {
  const [open, setOpen] = useState<number | null>(null);
  const [lead, ...rest] = photos.map((photo, index) => ({ ...photo, index }));
  const portrait = lead && lead.ratio < 1;

  // On phones two tall photos in a row share a line; everything else gets the full width.
  const paired = new Set<number>();
  for (let i = 0; i < rest.length - 1; i++) {
    if (rest[i].ratio < 1 && rest[i + 1].ratio < 1) {
      paired.add(rest[i].index).add(rest[i + 1].index);
      i++;
    }
  }

  return (
    <>
      <div
        className={`grid items-center gap-12 lg:gap-16 ${
          !lead ? "" : portrait ? "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]" : "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
        }`}
      >
        <div>{children}</div>
        {lead && (
          <Reveal delay={0.15} className={portrait ? "w-full max-w-[460px] lg:justify-self-end" : "w-full max-w-[720px]"}>
            <Thumb photo={lead} alt={alt} onOpen={setOpen} priority sizes={portrait ? "(max-width: 520px) 92vw, 440px" : "(max-width: 760px) 92vw, 680px"} />
          </Reveal>
        )}
      </div>

      {rest.length > 0 && (
        <div className="mt-6 grid grid-cols-2 items-center gap-x-3 gap-y-6 md:mt-20 md:flex md:flex-col md:items-stretch md:gap-10">
          {hangInRows(rest, 320).map((row) => {
            const ratios = row.reduce((sum, p) => sum + p.ratio, 0);
            return (
              <div
                key={row[0].index}
                className="contents md:mx-auto md:flex md:w-full md:gap-10"
                style={{ maxWidth: Math.round(ratios * 430 + row.length * 38 + (row.length - 1) * 40) }}
              >
                {row.map((p, i) => (
                  <Reveal key={p.url} delay={i * 0.08} className={`wall-item min-w-0 ${paired.has(p.index) ? "" : "col-span-2"}`} style={{ "--grow": p.ratio } as React.CSSProperties}>
                    <Thumb photo={p} alt={alt} onOpen={setOpen} sizes={`(max-width: 767px) ${paired.has(p.index) ? 46 : 92}vw, ${Math.min(60, Math.ceil((p.ratio / ratios) * 95))}vw`} />
                  </Reveal>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {open !== null && <Lightbox photos={photos} alt={alt} start={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function Thumb({
  photo,
  alt,
  sizes,
  priority,
  onOpen,
}: {
  photo: Photo & { index: number };
  alt: string;
  sizes: string;
  priority?: boolean;
  onOpen: (index: number) => void;
}) {
  const video = photo.type === "video";
  return (
    <button
      type="button"
      onClick={() => onOpen(photo.index)}
      aria-label={`${video ? "Play video" : "View photo"} ${photo.index + 1} full screen`}
      className="group block w-full cursor-zoom-in outline-none"
    >
      {video ? (
        <Frame ratio={photo.ratio}>
          <video src={`${photo.url}#t=0.1`} preload="metadata" muted playsInline className="absolute inset-0 h-full w-full object-cover" />
          <span className="absolute inset-0 flex items-center justify-center">
            <PlayMark />
          </span>
        </Frame>
      ) : (
        <FramedPhoto
          src={photo.url}
          alt={`${alt}, photo ${photo.index + 1}`}
          ratio={photo.ratio}
          position={photo.position}
          sizes={sizes}
          priority={priority}
        />
      )}
    </button>
  );
}

export function PlayMark() {
  return (
    <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold-200/60 bg-ink-950/60 text-gold-200 backdrop-blur-sm transition-transform duration-700 ease-expo group-hover:scale-110">
      <svg viewBox="0 0 16 16" className="ml-0.5 h-5 w-5" fill="currentColor" aria-hidden="true">
        <path d="M4.5 2.5 13 8l-8.5 5.5Z" />
      </svg>
    </span>
  );
}

/**
 * Full-screen viewer on a native <dialog>: Escape, focus trapping and focus
 * return come from the browser. Arrow keys and sideways swipes change photo.
 */
export function Lightbox({
  photos,
  alt,
  start,
  onClose,
  unoptimized,
}: {
  photos: Photo[];
  alt: string;
  start: number;
  onClose: () => void;
  /** Private photos must come straight from their own address, never through the shared image cache. */
  unoptimized?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(start);
  const step = useCallback((by: number) => setIndex((i) => (i + by + photos.length) % photos.length), [photos.length]);
  const photo = photos[index];
  const many = photos.length > 1;

  useEffect(() => {
    const dialog = ref.current!;
    const root = document.documentElement;
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    dialog.showModal();
    lenis?.stop();
    root.style.overflow = "hidden";
    return () => {
      dialog.close();
      root.style.overflow = "";
      lenis?.start();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      // A close left over from the effect re-running arrives while it is open again.
      onClose={() => !ref.current?.open && onClose()}
      onKeyDown={(e) => {
        if (!many || photo.type === "video") return;
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
      onClick={(e) => {
        // Anything that isn't the photo or a control is the backdrop.
        if (!(e.target as HTMLElement).closest("button, img, video")) onClose();
      }}
      onPointerDown={(e) => {
        swipe.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        const from = swipe.current;
        swipe.current = null;
        if (!from || !many || photo.type === "video") return;
        const dx = e.clientX - from.x;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - from.y) * 1.5) step(dx < 0 ? 1 : -1);
      }}
      aria-label={`${alt}, photos`}
      data-lenis-prevent
      className="lightbox m-0 h-[100dvh] max-h-none w-screen max-w-none touch-pan-y select-none bg-ink-950/95 p-0 text-bone"
    >
      <div className="grid h-full grid-rows-[auto_minmax(0,1fr)_auto]">
        <div className="flex items-center justify-between px-5 py-4 md:px-8">
          <p className="font-mono text-xs tracking-[0.18em] text-bone/70" aria-live="polite">
            {index + 1} / {photos.length}
          </p>
          <ViewerButton label="Close" onClick={onClose}>
            <path d="m4 4 8 8M12 4l-8 8" />
          </ViewerButton>
        </div>

        <div className="flex min-h-0 items-center justify-center px-4 md:px-24">
          {photo.type === "video" ? (
            <video key={photo.url} src={photo.url} controls autoPlay playsInline className="max-h-full max-w-full border border-gold-300/40" />
          ) : (
            <span key={photo.url} className="lightbox-photo relative h-full w-full max-w-[1400px]">
              <Image src={photo.url} alt={`${alt}, photo ${index + 1}`} fill unoptimized={unoptimized} draggable={false} sizes="100vw" className="object-contain" />
            </span>
          )}
        </div>

        <div className="flex h-20 items-center justify-center gap-3">
          {many && (
            <>
              <ViewerButton label="Previous photo" onClick={() => step(-1)}>
                <path d="M10 3 5 8l5 5" />
              </ViewerButton>
              <ViewerButton label="Next photo" onClick={() => step(1)}>
                <path d="m6 3 5 5-5 5" />
              </ViewerButton>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}

function ViewerButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex h-12 w-12 items-center justify-center rounded-full border border-bone/25 text-bone/90 transition-colors duration-500 hover:border-gold-200/70 hover:text-gold-200"
    >
      <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
        {children}
      </svg>
    </button>
  );
}
