"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Frame, PHOTO_GRADE } from "@/components/ui/Frame";
import { PlayMark } from "@/components/PhotoGallery";
import { getYoutubeEmbedUrl, getYoutubeThumbnail } from "@/lib/youtube";

export type TestimonialData = {
  id: string;
  kind: string;
  customerName: string;
  reviewText: string | null;
  location: string | null;
  rating: number | null;
  videoUrl: string | null;
  thumbnail: string | null;
  response: string | null;
};

/** A client on film: the still first, and the video only downloads once it is played. */
export function VideoTestimonial({ t }: { t: TestimonialData }) {
  const [playing, setPlaying] = useState(false);
  // Films shot upright reshape the frame once they load, instead of playing between black bars.
  const [ratio, setRatio] = useState(16 / 9);
  const frame = useRef<HTMLDivElement>(null);
  const embedUrl = getYoutubeEmbedUrl(t.videoUrl);
  const thumbnail = t.thumbnail || getYoutubeThumbnail(t.videoUrl);
  if (!t.videoUrl) return null;

  return (
    <figure>
      <div
        ref={frame}
        className="transition-[max-width] duration-1000 ease-expo"
        style={{ maxWidth: ratio < 1 ? `calc(78svh * ${ratio.toFixed(4)})` : "860px" }}
      >
        <Frame ratio={ratio} openingClassName="transition-[aspect-ratio] duration-1000 ease-expo">
          {!playing ? (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="group absolute inset-0 flex items-center justify-center"
              aria-label={`Play the video from ${t.customerName}`}
            >
              {thumbnail && (
                <Image src={thumbnail} alt="" fill sizes="(max-width: 900px) 92vw, 860px" className={PHOTO_GRADE} />
              )}
              <span className="absolute inset-0 bg-ink-950/20 transition-opacity duration-700 group-hover:opacity-0" />
              <span className="relative">
                <PlayMark />
              </span>
            </button>
          ) : embedUrl ? (
            <iframe
              src={embedUrl}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              title={`Video from ${t.customerName}`}
              className="absolute inset-0 h-full w-full border-0"
            />
          ) : (
            <video
              src={t.videoUrl}
              controls
              autoPlay
              playsInline
              onLoadedMetadata={(e) => {
                const { videoWidth, videoHeight } = e.currentTarget;
                if (!videoWidth || !videoHeight) return;
                setRatio(videoWidth / videoHeight);
                if (videoHeight > videoWidth) {
                  setTimeout(() => frame.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 1050);
                }
              }}
              className="absolute inset-0 h-full w-full bg-ink-950 object-contain"
            />
          )}
        </Frame>
      </div>
      <figcaption className="mt-6">
        <p className="font-serif text-2xl text-bone">{t.customerName}</p>
        {t.location && <p className="mt-1.5 text-[13px] text-gold-200/75">{t.location}</p>}
      </figcaption>
    </figure>
  );
}

export function TestimonialCard({ t }: { t: TestimonialData }) {
  return (
    <figure className="border-t border-bone/15 pt-8">
      {t.rating != null && (
        <p className="mb-5 flex gap-1" role="img" aria-label={`${t.rating} out of 5 stars`}>
          {Array.from({ length: 5 }).map((_, i) => (
            <svg key={i} viewBox="0 0 20 20" aria-hidden="true" className={`h-3.5 w-3.5 ${i < t.rating! ? "fill-gold-300" : "fill-white/15"}`}>
              <path d="M10 1.5l2.6 5.27 5.82.85-4.21 4.1.99 5.79L10 14.9l-5.2 2.61.99-5.79-4.21-4.1 5.82-.85z" />
            </svg>
          ))}
        </p>
      )}
      <blockquote className="font-serif text-xl leading-[1.5] text-bone/90 md:text-2xl md:leading-[1.45]">“{t.reviewText?.trim()}”</blockquote>
      <figcaption className="mt-6 text-sm text-gold-200/90">
        {t.customerName}
        {t.location && <span className="text-bone/60"> · {t.location}</span>}
      </figcaption>
      {t.response && (
        <div className="mt-6 border-l border-gold-300/40 pl-5">
          <p className="text-[13px] text-gold-200/75">Our reply</p>
          <p className="mt-1.5 text-[15px] leading-relaxed text-bone/65">{t.response}</p>
        </div>
      )}
    </figure>
  );
}
