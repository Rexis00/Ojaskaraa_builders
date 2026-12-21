"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { GoogleRatingBadge } from "@/components/ui/GoogleRatingBadge";
import { TestimonialCard, type TestimonialData } from "@/components/TestimonialCard";

const AUTO_ADVANCE_MS = 3500;

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center justify-center gap-1" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          viewBox="0 0 20 20"
          className={`h-4 w-4 ${i < rating ? "fill-gold-400" : "fill-white/15"}`}
        >
          <path d="M10 1.5l2.6 5.27 5.82.85-4.21 4.1.99 5.79L10 14.9l-5.2 2.61.99-5.79-4.21-4.1 5.82-.85z" />
        </svg>
      ))}
    </div>
  );
}

export function TestimonialsTeaser({ testimonials }: { testimonials: TestimonialData[] }) {
  const reviews = testimonials.filter((t) => t.kind !== "video" && t.reviewText);
  const videos = testimonials.filter((t) => t.kind === "video" && t.videoUrl);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (reviews.length <= 1 || paused) return;
    timerRef.current = setInterval(() => {
      setIndex((i) => (i + 1) % reviews.length);
    }, AUTO_ADVANCE_MS);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [reviews.length, paused]);

  if (reviews.length === 0 && videos.length === 0) return null;
  const current = reviews[index];

  const goTo = (next: number) => {
    setIndex((next + reviews.length) % reviews.length);
  };

  return (
    <section id="testimonials" className="relative scroll-mt-28 overflow-hidden bg-ink-950 py-28 md:py-40">
      <div className="pointer-events-none absolute inset-0 blueprint-grid opacity-30" />
      {/* Giant hollow quotation mark behind the section */}
      <span aria-hidden="true" className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 select-none font-serif text-[34rem] leading-none text-outline opacity-60">
        &ldquo;
      </span>
      <div className="relative mx-auto max-w-5xl px-6 md:px-10">
        <Reveal>
          <SectionHeading
            eyebrow="In Their Words"
            index="06"
            title="Trusted Across Nepal"
            align="center"
            className="mx-auto items-center text-center"
          />
        </Reveal>

        <Reveal delay={0.08} className="mt-8 flex justify-center">
          <GoogleRatingBadge />
        </Reveal>

        {videos.length > 0 && (
          <div className="mt-14">
            <Reveal>
              <p className="text-center font-mono text-[11px] uppercase tracking-[0.3em] text-gold-300">Watch Their Stories</p>
            </Reveal>
            <div className={`mt-8 grid grid-cols-1 gap-6 ${videos.length > 1 ? "sm:grid-cols-2" : "mx-auto max-w-md"}`}>
              {videos.map((v, i) => (
                <Reveal key={v.id} delay={i * 0.1}>
                  <TestimonialCard t={v} />
                </Reveal>
              ))}
            </div>
          </div>
        )}

        {current && (
          <div
            className={`relative ${videos.length > 0 ? "mt-16" : "mt-14"}`}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div className="crop-marks relative overflow-hidden px-2 py-10 sm:px-10 sm:py-14">

              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -30, filter: "blur(10px)" }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  className="text-center"
                >
                  <p className="mx-auto max-w-3xl font-serif text-2xl italic leading-[1.4] text-bone/90 sm:text-3xl md:text-[2.4rem] md:leading-[1.35]">
                    {current.reviewText}
                  </p>

                  {current.rating != null && (
                    <div className="mt-6">
                      <Stars rating={current.rating} />
                    </div>
                  )}

                  <p className="mt-8 font-mono text-xs font-medium uppercase tracking-[0.3em] text-gold-200">
                    {current.customerName}
                  </p>
                  {current.location && (
                    <p className="mt-1 text-xs text-bone/50">{current.location}</p>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {reviews.length > 1 && (
              <div className="mx-auto mt-2 h-px w-48 overflow-hidden bg-bone/10">
                <div
                  key={`${current.id}-${paused}`}
                  className="h-full origin-left bg-gold-400"
                  style={{ animation: paused ? "none" : `progress-fill ${AUTO_ADVANCE_MS}ms linear forwards`, transform: paused ? "scaleX(0)" : undefined }}
                />
              </div>
            )}

            {reviews.length > 1 && (
              <div className="mt-8 flex items-center justify-center gap-6">
                <button
                  type="button"
                  aria-label="Previous testimonial"
                  onClick={() => goTo(index - 1)}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-700/30 text-gold-300 transition-colors duration-300 hover:border-gold-400 hover:text-gold-400"
                >
                  <svg viewBox="0 0 20 20" className="h-4 w-4 fill-current">
                    <path d="M12.5 3 6 10l6.5 7 1.4-1.3L8.8 10l5.1-5.7z" />
                  </svg>
                </button>

                <div className="flex items-center gap-2">
                  {reviews.map((r, i) => (
                    <button
                      key={r.id}
                      type="button"
                      aria-label={`Go to testimonial ${i + 1}`}
                      onClick={() => goTo(i)}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        i === index ? "w-6 bg-gold-400" : "w-2 bg-white/20 hover:bg-white/35"
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  aria-label="Next testimonial"
                  onClick={() => goTo(index + 1)}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-700/30 text-gold-300 transition-colors duration-300 hover:border-gold-400 hover:text-gold-400"
                >
                  <svg viewBox="0 0 20 20" className="h-4 w-4 fill-current">
                    <path d="M7.5 3 14 10l-6.5 7-1.4-1.3L11.2 10 6.1 4.3z" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        )}

        <Reveal delay={0.2} className="mt-14 flex justify-center">
          <Button href="/testimonials" variant="outline">
            Read All Testimonials
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
