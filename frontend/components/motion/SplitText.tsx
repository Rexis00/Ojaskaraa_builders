"use client";

import { motion, type Variants } from "framer-motion";
import { Fragment, type ElementType } from "react";

const ease = [0.16, 1, 0.3, 1] as const;

export type SplitTextProps = {
  text: string;
  as?: ElementType;
  className?: string;
  /** Words (exact, case-insensitive, punctuation ignored) to set in gold italic. "last" accents the final word. */
  accent?: string[] | "last" | "none";
  delay?: number;
  stagger?: number;
  /** Animate when scrolled into view (default) or as soon as `play` turns true. */
  play?: boolean;
  by?: "word" | "char";
  accentClassName?: string;
};

const container = (stagger: number, delay: number): Variants => ({
  hidden: {},
  shown: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

const piece: Variants = {
  hidden: { y: "105%" },
  shown: { y: "0%", transition: { duration: 1.2, ease } },
};

// motion.create() makes a new component type each call, so cache one per tag:
// creating it during render would remount the headline on every re-render.
const motionTags = new Map<ElementType, ElementType>();
function motionTag(tag: ElementType): ElementType {
  let m = motionTags.get(tag);
  if (!m) {
    m = motion.create(tag as string) as unknown as ElementType;
    motionTags.set(tag, m);
  }
  return m;
}

const clean = (w: string) => w.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();

/**
 * Headline reveal: every word (or letter) rises out of its own clipping mask,
 * staggered, the way type is set in print-led editorial sites. The full text
 * stays in the DOM as real words, so it is still read by search engines and
 * screen readers exactly as written.
 */
export function SplitText({
  text,
  as: Tag = "span",
  className = "",
  accent = "none",
  delay = 0,
  stagger,
  play,
  by = "word",
  accentClassName = "italic text-gold-200",
}: SplitTextProps) {
  const words = text.split(/\s+/).filter(Boolean);
  const accentSet = new Set(
    accent === "last" ? [clean(words[words.length - 1] ?? "")] : accent === "none" ? [] : accent.map(clean)
  );
  const step = stagger ?? (by === "char" ? 0.03 : 0.06);
  const controlled = play !== undefined;
  const MotionTag = motionTag(Tag);

  return (
    <MotionTag
      className={className}
      variants={container(step, delay)}
      initial="hidden"
      {...(controlled
        ? { animate: play ? "shown" : "hidden" }
        : { whileInView: "shown", viewport: { once: true, margin: "-10% 0px" } })}
    >
      {words.map((word, wi) => {
        const isAccent = accentSet.has(clean(word));
        const pieces = by === "char" ? Array.from(word) : [word];
        return (
          <Fragment key={wi}>
            {/* Padding + equal negative margin widens the clipping mask without moving
                the word, so italic overhangs and descenders aren't cut off. */}
            <span
              className={`-mb-[0.14em] inline-flex overflow-hidden pb-[0.14em] align-bottom ${
                isAccent ? `-mx-[0.22em] px-[0.22em] ${accentClassName}` : "-mx-[0.1em] px-[0.1em]"
              }`}
            >
              {pieces.map((p, pi) => (
                <motion.span key={pi} variants={piece} className="inline-block will-change-transform" style={{ transformOrigin: "0% 100%" }}>
                  {p}
                </motion.span>
              ))}
            </span>
            {wi < words.length - 1 && " "}
          </Fragment>
        );
      })}
    </MotionTag>
  );
}
