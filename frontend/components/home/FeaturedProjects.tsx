"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { Frame, PHOTO_GRADE } from "@/components/ui/Frame";
import type { GalleryProject } from "./galleryPhotos";

const DRIFT = 34; // px per second: a slow, constant glide
const REST_AFTER_USE = 2.5; // seconds of stillness after an arrow or keyboard move
const PARALLAX = 3.5; // % the photo slides inside its frame across the screen

const mod = (n: number, m: number) => ((n % m) + m) % m;

/**
 * Every project as a framed photo on one endless, gliding line. It drifts by
 * itself, can be dragged or swiped with momentum, and eases to a stop under
 * the pointer. The list is rendered three times so the loop has no seam; only
 * the middle copy is exposed to keyboards and screen readers.
 */
export function FeaturedProjects({ projects }: { projects: GalleryProject[] }) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [paused, setPaused] = useState(false);

  // Animation state lives in a ref: it changes every frame and must not re-render.
  const s = useRef({
    x: 0, // distance travelled; card n sits at the left margin when x = offsets[n]
    v: 0,
    target: null as number | null,
    rest: 0,
    hover: false,
    paused: false,
    reduced: false,
    drag: null as null | { id: number; startX: number; originX: number; lastX: number; lastT: number; moved: boolean },
    suppressClick: false,
    loop: 1,
    pad: 0,
    offsets: [] as number[],
  }).current;

  useEffect(() => {
    s.paused = paused;
  }, [paused, s]);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track || projects.length === 0) return;

    s.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cards = [...track.children] as HTMLElement[];
    const photos = cards.map((c) => c.querySelector<HTMLElement>("[data-photo]"));
    let lefts: number[] = [];
    let widths: number[] = [];
    let screen = 0;

    const render = () => {
      const shift = s.pad - s.loop - mod(s.x, s.loop);
      track.style.transform = `translate3d(${shift}px,0,0)`;
      for (let i = 0; i < cards.length; i++) {
        const left = lefts[i] + shift;
        if (left > screen + 200 || left + widths[i] < -200) continue;
        const p = (left + widths[i] / 2) / screen - 0.5; // -0.5 left edge … 0.5 right edge
        const photo = photos[i];
        if (photo && !s.reduced) photo.style.transform = `translate3d(${(-p * 2 * PARALLAX).toFixed(3)}%,0,0)`;
      }
    };

    const measure = () => {
      const n = projects.length;
      lefts = cards.map((c) => c.offsetLeft);
      widths = cards.map((c) => c.offsetWidth);
      const progress = s.x / s.loop;
      s.loop = lefts[n] - lefts[0];
      if (s.offsets.length) s.x = progress * s.loop; // keep our place through a resize
      s.offsets = lefts.slice(0, n).map((l) => l - lefts[0]);
      screen = viewport.clientWidth;
      s.pad = headRef.current?.getBoundingClientRect().left ?? 0;
      render();
    };

    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!s.drag) {
        if (s.target !== null) {
          // Critically damped spring: starts and lands softly, never overshoots.
          const k = 16;
          s.v += (k * (s.target - s.x) - 2 * Math.sqrt(k) * s.v) * dt;
          s.x += s.v * dt;
          if (Math.abs(s.target - s.x) < 0.4 && Math.abs(s.v) < 4) {
            s.x = s.target;
            s.v = 0;
            s.target = null;
            s.rest = REST_AFTER_USE;
          }
        } else {
          s.rest = Math.max(0, s.rest - dt);
          const cruise = s.hover || s.paused || s.reduced || s.rest > 0 ? 0 : DRIFT;
          s.v += (cruise - s.v) * (1 - Math.exp(-dt / 0.7));
          s.x += s.v * dt;
        }
      }
      render();
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(viewport);
    resize.observe(track);

    // Animate only while on screen; load the photos shortly before that.
    const visible = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()));
    visible.observe(viewport);
    const approach = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setNear(true);
        approach.disconnect();
      },
      { rootMargin: "900px 0px" },
    );
    approach.observe(viewport);

    // Sideways trackpad swipes move the gallery; vertical ones scroll the page.
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      s.target = null;
      s.v = Math.max(-2600, Math.min(2600, s.v + e.deltaX * 5));
    };
    viewport.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      stop();
      resize.disconnect();
      visible.disconnect();
      approach.disconnect();
      viewport.removeEventListener("wheel", onWheel);
    };
  }, [projects.length, s]);

  const glideTo = useCallback(
    (x: number) => {
      if (s.reduced) {
        s.x = x;
        s.v = 0;
      } else {
        s.target = x;
      }
    },
    [s],
  );

  /** Glide so the next (or previous) card lines up with the page margin. */
  const step = (dir: 1 | -1) => {
    const from = s.target ?? s.x;
    const lap = Math.floor(from / s.loop);
    const stops = [-1, 0, 1].flatMap((l) => s.offsets.map((o) => o + (lap + l) * s.loop));
    const next =
      dir === 1 ? stops.find((o) => o > from + 24) : stops.reverse().find((o) => o < from - 24);
    if (next !== undefined) glideTo(next);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    s.suppressClick = false;
    s.target = null;
    s.v = 0;
    s.drag = { id: e.pointerId, startX: e.clientX, originX: s.x, lastX: e.clientX, lastT: e.timeStamp, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = s.drag;
    if (!d || d.id !== e.pointerId) return;
    if (!d.moved) {
      if (Math.abs(e.clientX - d.startX) < 6) return;
      d.moved = true;
      d.startX = e.clientX; // no jump when the drag takes hold
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    s.x = d.originX - (e.clientX - d.startX);
    const dt = (e.timeStamp - d.lastT) / 1000;
    if (dt > 0) s.v = s.v * 0.6 + (-(e.clientX - d.lastX) / dt) * 0.4;
    d.lastX = e.clientX;
    d.lastT = e.timeStamp;
  };
  const onPointerEnd = (e: React.PointerEvent) => {
    const d = s.drag;
    if (!d || d.id !== e.pointerId) return;
    s.suppressClick = d.moved;
    // Held still before letting go: no throw.
    if (!d.moved || e.timeStamp - d.lastT > 80) s.v = 0;
    s.v = Math.max(-2600, Math.min(2600, s.v));
    s.drag = null;
  };

  if (projects.length === 0) return null;

  return (
    <section className="overflow-x-clip bg-ink-950 py-16 md:py-32" aria-label="Projects">
      <div className="mx-auto max-w-[1200px] px-5 md:px-10">
        <div ref={headRef} className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading eyebrow="Selected Work" title="Recent Projects" size="md" />
          <Reveal delay={0.15} className="flex items-center justify-between gap-8">
            <Button href="/projects" variant="text">
              All Projects
            </Button>
            <div className="flex gap-2">
              <GalleryButton label="Previous project" onClick={() => step(-1)}>
                <path d="M10 3 5 8l5 5" />
              </GalleryButton>
              <GalleryButton
                label={paused ? "Resume the moving gallery" : "Pause the moving gallery"}
                onClick={() => setPaused((p) => !p)}
              >
                {paused ? <path d="M6 3.5 12 8l-6 4.5Z" /> : <path d="M6 4v8M10 4v8" />}
              </GalleryButton>
              <GalleryButton label="Next project" onClick={() => step(1)}>
                <path d="m6 3 5 5-5 5" />
              </GalleryButton>
            </div>
          </Reveal>
        </div>
      </div>

      <Reveal delay={0.1}>
        <div
          ref={viewportRef}
          className="mt-10 cursor-grab touch-pan-y select-none overflow-x-clip pb-6 active:cursor-grabbing md:mt-16 md:[mask-image:linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent)]"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") s.hover = true;
          }}
          onPointerLeave={() => {
            s.hover = false;
            // Pressed, then slid off without dragging: the release lands elsewhere.
            if (s.drag && !s.drag.moved) s.drag = null;
          }}
          onClickCapture={(e) => {
            if (!s.suppressClick) return;
            e.preventDefault();
            e.stopPropagation();
            s.suppressClick = false;
          }}
        >
          <div ref={trackRef} className="relative flex w-max items-start will-change-transform">
            {[0, 1, 2].flatMap((copy) =>
              projects.map((p, i) => (
                <ProjectFrame
                  key={`${copy}-${p.id}`}
                  project={p}
                  clone={copy !== 1}
                  eager={near}
                  onKeyboardFocus={() => glideTo(Math.floor(s.x / s.loop) * s.loop + s.offsets[i])}
                />
              )),
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function ProjectFrame({
  project: p,
  clone,
  eager,
  onKeyboardFocus,
}: {
  project: GalleryProject;
  clone: boolean;
  eager: boolean;
  onKeyboardFocus: () => void;
}) {
  const landscape = p.shape === "landscape";
  return (
    <div aria-hidden={clone || undefined} className="shrink-0 pr-5 md:pr-10">
      <Link
        href={`/projects/${p.slug}`}
        draggable={false}
        tabIndex={clone ? -1 : undefined}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible")) onKeyboardFocus();
        }}
        className="group block w-min outline-none"
      >
        <Frame
          openingClassName={`h-[250px] sm:h-[340px] lg:h-[min(52vh,460px)] lg:min-h-[340px] ${
            landscape ? "aspect-[5/4] sm:aspect-[4/3]" : "aspect-[4/5] sm:aspect-[3/4]"
          }`}
        >
          <div data-photo className="absolute inset-y-0 -inset-x-[4%] will-change-transform">
            <Image
              src={p.photo}
              alt={clone ? "" : [p.title, p.category, p.location].filter(Boolean).join(", ")}
              fill
              draggable={false}
              loading={eager ? "eager" : "lazy"}
              sizes={landscape ? "(max-width: 640px) 340px, 660px" : "(max-width: 640px) 220px, 380px"}
              style={{ objectPosition: p.position }}
              className={PHOTO_GRADE}
            />
          </div>
        </Frame>

        <div className="mt-5 flex items-start justify-between gap-4 md:mt-6">
          <div>
            <h3 className="font-serif text-xl leading-tight text-bone transition-colors duration-500 group-hover:text-gold-200 md:text-2xl">
              {p.title}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-bone/65 md:text-[13px]">
              {[p.category, p.location].filter(Boolean).join(" · ")}
            </p>
          </div>
          <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
            className="mt-2 hidden h-4 w-4 shrink-0 -translate-x-2 text-gold-200 opacity-0 transition-all duration-700 ease-expo group-hover:translate-x-0 group-hover:opacity-100 md:block"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          >
            <path d="M2 8h11M9 4l4 4-4 4" />
          </svg>
        </div>
      </Link>
    </div>
  );
}

function GalleryButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex h-11 w-11 items-center justify-center rounded-full border border-bone/20 text-bone/80 transition-colors duration-500 hover:border-gold-200/70 hover:text-gold-200"
    >
      <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
        {children}
      </svg>
    </button>
  );
}
