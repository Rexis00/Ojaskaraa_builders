import Link from "next/link";
import { FramedPhoto } from "./Frame";
import { hangInRows } from "./hangInRows";
import { Reveal } from "./Reveal";

export type WallItem = {
  href: string;
  title: string;
  meta?: string;
  text?: string | null;
  alt: string;
  src: string;
  ratio: number;
  position?: string;
};

// Frame border + mat + inner line, both sides, from md up. Giving each photo
// this basis and growing by its shape makes every photo in a row equally tall.
const FRAME_PX = 38;

/** Framed, captioned links hung in even rows; one per line on phones. */
export function PhotoWall({
  items,
  target,
  maxHeight = 460,
  heading: Heading = "h2",
}: {
  items: WallItem[];
  target?: number;
  /** Tallest a photo may get when a row has too few to fill the width. */
  maxHeight?: number;
  heading?: "h2" | "h3";
}) {
  // One picture alone would leave half the page empty, so its words go beside it.
  const single = items.length === 1;
  return (
    <div className="flex flex-col gap-14 md:gap-20">
      {hangInRows(items, target).map((row, r) => {
        const ratios = row.reduce((sum, p) => sum + p.ratio, 0);
        return (
          <div
            key={r}
            className="flex flex-col gap-14 md:flex-row md:items-start md:gap-10"
            // A row too short to fill the width keeps a sensible height instead.
            style={single ? undefined : { maxWidth: Math.round(ratios * maxHeight + row.length * FRAME_PX + (row.length - 1) * 40) }}
          >
            {row.map((p, i) => (
              <Reveal key={p.href} delay={i * 0.08} className="wall-item min-w-0" style={{ "--grow": p.ratio } as React.CSSProperties}>
                <Link href={p.href} className={`group block outline-none ${single ? "md:grid md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-center md:gap-16" : ""}`}>
                  <FramedPhoto
                    src={p.src}
                    alt={p.alt}
                    ratio={p.ratio}
                    position={p.position}
                    priority={r === 0 && i === 0}
                    sizes={`(max-width: 767px) 92vw, ${Math.min(95, Math.ceil((p.ratio / ratios) * 95))}vw`}
                  />
                  <div className={`mt-5 flex items-start justify-between gap-4 ${single ? "md:mt-0" : "md:mt-6"}`}>
                    <div className="min-w-0">
                      <Heading className="font-serif text-2xl leading-tight text-bone transition-colors duration-500 group-hover:text-gold-200">
                        {p.title}
                      </Heading>
                      {p.meta && <p className="mt-2 text-[13px] leading-relaxed text-gold-200/75">{p.meta}</p>}
                      {p.text && <p className="mt-2.5 max-w-md text-[15px] leading-relaxed text-bone/65">{p.text}</p>}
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
              </Reveal>
            ))}
          </div>
        );
      })}
    </div>
  );
}
