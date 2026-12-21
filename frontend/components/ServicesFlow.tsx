"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { Frame, FramedPhoto, PHOTO_GRADE } from "@/components/ui/Frame";
import { Reveal } from "@/components/ui/Reveal";

type Media = { title: string; description: string | null; image: string | null; mediaType?: string; ratio: number };
export type FlowService = Media & { id: string; children: (Media & { id: string })[] };

/** The journey from idea to handover: numbered steps along a line that fills as you scroll. */
export function ServicesFlow({ services }: { services: FlowService[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 60%", "end 60%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 60, damping: 24 });

  return (
    <ol ref={ref} className="relative flex flex-col gap-20 md:gap-36">
      <div aria-hidden="true" className="absolute inset-y-0 left-1/2 hidden w-px bg-bone/10 md:block" />
      <motion.div
        aria-hidden="true"
        style={{ scaleY: progress }}
        className="absolute inset-y-0 left-1/2 hidden w-px origin-top bg-gradient-to-b from-gold-200/80 to-gold-500/60 md:block"
      />
      {services.map((s, i) => {
        const flipped = i % 2 === 1;
        return (
          <li key={s.id}>
            <div className="grid items-center gap-8 md:grid-cols-2 md:gap-28">
              <Reveal className={flipped ? "md:order-2" : ""}>
                <StepMedia media={s} sizes="(max-width: 767px) 92vw, 500px" />
              </Reveal>
              <Reveal delay={0.12}>
                <p className="font-mono text-xs tracking-[0.24em] text-gold-300/90">
                  {String(i + 1).padStart(2, "0")} <span className="text-bone/65">/ {String(services.length).padStart(2, "0")}</span>
                </p>
                <h2 className="mt-5 font-serif text-3xl leading-tight text-bone md:text-[2.75rem]">{s.title}</h2>
                {s.description && <p className="mt-5 max-w-md text-base leading-relaxed text-bone/65 md:text-lg">{s.description.trim()}</p>}
              </Reveal>
            </div>

            {s.children.length > 0 && (
              // Opaque, so the line passes behind these two instead of between them.
              <div className="relative mt-14 grid gap-12 bg-ink-950 md:mt-20 md:grid-cols-2 md:gap-28 md:py-4">
                {s.children.map((c, ci) => (
                  <Reveal key={c.id} delay={ci * 0.1}>
                    <StepMedia media={c} sizes="(max-width: 767px) 92vw, 500px" />
                    <h3 className="mt-6 font-serif text-2xl text-bone">{c.title}</h3>
                    {c.description && <p className="mt-2.5 max-w-md text-[15px] leading-relaxed text-bone/65">{c.description.trim()}</p>}
                  </Reveal>
                ))}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function StepMedia({ media: m, sizes }: { media: Media; sizes: string }) {
  if (!m.image) return null;
  return (
    <div className="group">
      {m.mediaType === "video" ? (
        <Frame ratio={4 / 3}>
          <video src={m.image} autoPlay loop muted playsInline className={`absolute inset-0 h-full w-full ${PHOTO_GRADE}`} />
        </Frame>
      ) : (
        <FramedPhoto src={m.image} alt={m.title} ratio={m.ratio} sizes={sizes} />
      )}
    </div>
  );
}
