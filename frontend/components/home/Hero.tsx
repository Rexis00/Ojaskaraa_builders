"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { SplitText } from "@/components/motion/SplitText";

const expo = [0.16, 1, 0.3, 1] as const;
const curtain = [0.76, 0, 0.24, 1] as const;
// Colour grade for the hero film: muted, slightly warm, softer contrast —
// takes the glossy "stock render" edge off the footage.
const GRADE = "saturate(0.55) contrast(0.95) brightness(0.82) sepia(0.12)";

// Video plays at 65% speed (a 35% slowdown) for a more cinematic feel —
// this only changes playback rate, so the source quality is untouched.
const VIDEO_PLAYBACK_RATE = 0.5;
// Fallback only: normally the hero plays the moment <LoadingScreen> opens
// its curtain ("loader-done"), so the two read as one continuous sequence.
const TEXT_REVEAL_FALLBACK_MS = 5000;

export function Hero({ heroImage, heroVideoUrl }: { heroImage: string; heroVideoUrl?: string | null }) {
  const videoSrc = heroVideoUrl || "/video/hero-bg.mp4";
  // The mobile variant is generated on the fly by Cloudinary via a w_854
  // resize transformation inserted into the URL — not a separately
  // pre-transcoded file (see app/api/admin/upload/route.ts; local ffmpeg
  // transcoding was removed since Render's free-tier CPU is far too
  // throttled for it). Non-Cloudinary sources (e.g. the bundled default
  // background video) have no smaller variant, so <source media> just
  // points both sizes at the same file for those.
  const mobileVideoSrc = videoSrc.includes("res.cloudinary.com/")
    ? videoSrc.replace("/upload/", "/upload/w_854/")
    : videoSrc;
  const [revealed, setRevealed] = useState(false);
  const [skipVideo, setSkipVideo] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const mediaY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
  const frameY = useTransform(scrollYProgress, [0, 1], ["0%", "-8%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "-20%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);

  useEffect(() => {
    const play = () => setRevealed(true);
    if ((window as unknown as { __loaderDone?: boolean }).__loaderDone) {
      play();
      return;
    }
    window.addEventListener("loader-done", play);
    const t = setTimeout(play, TEXT_REVEAL_FALLBACK_MS);
    return () => {
      window.removeEventListener("loader-done", play);
      clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    // Respect a device/connection that's explicitly asking for less: no
    // point spending bandwidth and GPU decode time on background video for
    // someone who has turned on Data Saver, is on a 2G/3G connection, or
    // has told their OS they don't want motion — the poster image already
    // carries the same scene.
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const slowConnection = conn?.saveData || conn?.effectiveType === "slow-2g" || conn?.effectiveType === "2g";
    if (motionQuery.matches || slowConnection) {
      setSkipVideo(true);
      // Nothing for <LoadingScreen> to wait for in this case — let it lift
      // on its own timer instead of sitting through MAX_WAIT_FOR_VIDEO_MS.
      window.dispatchEvent(new Event("hero-video-ready"));
    }
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || skipVideo) return;
    video.playbackRate = VIDEO_PLAYBACK_RATE;
    const onLoaded = () => {
      video.playbackRate = VIDEO_PLAYBACK_RATE;
    };
    // Tells <LoadingScreen> the video is actually ready to play, instead of
    // the loading screen lifting on a fixed timer regardless — on a cold
    // cache the video (several MB) can still be buffering well past that
    // timer, which used to leave the poster image showing underneath.
    const onReady = () => window.dispatchEvent(new Event("hero-video-ready"));
    video.addEventListener("loadedmetadata", onLoaded);
    video.addEventListener("canplay", onReady);
    if (video.readyState >= 3) onReady(); // already buffered by the time this attaches

    // The `autoPlay` attribute isn't honored reliably everywhere (mobile
    // data-saver modes, some in-app/embedded browser webviews) even when
    // muted+playsInline — when it's silently skipped the video just sits on
    // its poster frame, which is indistinguishable from a static photo. A
    // programmatic play() is a broader-supported second attempt; retry once
    // more on canplay in case the first attempt fired before enough of the
    // video had buffered to actually start.
    const tryPlay = () => { video.play().catch(() => {}); };
    tryPlay();
    video.addEventListener("canplay", tryPlay);
    return () => {
      video.removeEventListener("loadedmetadata", onLoaded);
      video.removeEventListener("canplay", onReady);
      video.removeEventListener("canplay", tryPlay);
    };
  }, [skipVideo]);

  return (
    <section ref={sectionRef} className="relative min-h-[100svh] w-full overflow-hidden bg-ink-950">
      <div className="relative mx-auto grid min-h-[100svh] max-w-[1440px] grid-cols-1 items-end gap-10 px-5 pb-10 pt-28 md:gap-12 md:px-10 md:pb-12 md:pt-32 lg:grid-cols-12 lg:gap-10 lg:pb-16">
        {/* Type */}
        <motion.div style={{ y: contentY, opacity: contentOpacity }} className="relative z-10 lg:col-span-7 lg:pb-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: revealed ? 1 : 0 }}
            transition={{ duration: 1.2, delay: 0.3 }}
          >
            <h1 className="font-mono text-[11px] uppercase tracking-[0.26em] text-gold-300/90">
              Ojaskaraa Builders
              {/* Visually hidden keyword context for search engines and screen readers. */}
              <span className="sr-only"> — Construction Company &amp; Civil Engineers in Chitwan &amp; Kathmandu, Nepal</span>
            </h1>
          </motion.div>

          <p className="sr-only">We Create the Future.</p>
          <div aria-hidden="true" className="mt-8 font-serif text-[3.4rem] font-normal leading-[0.95] tracking-[-0.03em] text-bone sm:text-7xl lg:text-[6.5rem] xl:text-[7.5rem]">
            <SplitText text="We Create" play={revealed} delay={0.4} className="block" />
            <SplitText text="the Future." play={revealed} delay={0.55} accent={["Future"]} className="block" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 1.2, delay: 1.1, ease: expo }}
            className="mt-10 flex max-w-md flex-col gap-8"
          >
            <p className="text-base leading-relaxed text-bone/55">
              Architecture, engineering, construction and interiors — carried by one team from the first drawing to the
              day you get the keys.
            </p>
            <div className="flex flex-wrap items-center gap-6">
              <Button href="/contact" variant="solid">
                Get Free Consultation
              </Button>
              <Button href="/projects" variant="text">
                View Projects
              </Button>
            </div>
          </motion.div>
        </motion.div>

        {/* Framed, graded film */}
        <motion.div style={{ y: frameY }} className="relative lg:col-span-5">
          <motion.div
            className="relative aspect-[4/3] w-full overflow-hidden bg-ink-900 sm:aspect-[4/5] lg:aspect-[3/4]"
            initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
            animate={{ clipPath: revealed ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)" }}
            transition={{ duration: 1.6, delay: 0.2, ease: curtain }}
          >
            <motion.div className="absolute -inset-y-[8%] inset-x-0" style={{ y: mediaY }}>
              <motion.div
                className="h-full w-full"
                initial={{ scale: 1.2 }}
                animate={{ scale: revealed ? 1.04 : 1.2 }}
                transition={{ duration: 2.4, delay: 0.2, ease: expo }}
              >
            {skipVideo ? (
              heroImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={heroImage} alt="" className="h-full w-full object-cover" style={{ filter: GRADE }} />
              )
            ) : (
              <video
                key={videoSrc}
                ref={videoRef}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                className="h-full w-full object-cover object-[40%_50%]"
                style={{ filter: GRADE }}
              >
                <source src={mobileVideoSrc} type="video/mp4" media="(max-width: 768px)" />
                <source src={videoSrc} type="video/mp4" />
              </video>
            )}
              </motion.div>
            </motion.div>
            {/* Grade: lifted blacks, warm cast, soft fall-off to the base */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent to-ink-950/20" />
            <div className="pointer-events-none absolute inset-0 mix-blend-soft-light" style={{ background: "linear-gradient(160deg, rgba(234,190,58,0.18), rgba(18,11,29,0.4))" }} />
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: revealed ? 1 : 0 }}
            transition={{ duration: 1, delay: 1.4 }}
            className="mt-4 flex justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-bone/40"
          >
            <span>Bharatpur · Kathmandu</span>
            <span>Since 2013</span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
