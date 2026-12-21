"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, animate } from "framer-motion";
import { LionMark } from "./LionMark";

const curtain = [0.76, 0, 0.24, 1] as const;

const MIN_VISIBLE_MS = 1300;
// On the home page, the hero background video needs to actually be ready to
// play before this lifts — otherwise its poster image (an unrelated project
// photo) is left showing underneath for however long the video takes to
// buffer on a cold cache. Capped so a slow/failed video load can't hold the
// whole site hostage.
const MAX_WAIT_FOR_VIDEO_MS = 4000;

/**
 * Opening sequence: the lion mark fades in over a thin rule that fills, then
 * the whole screen lifts away. Fires "loader-done" so the hero can time its
 * own entrance to that moment.
 */
export function LoadingScreen() {
  const pathname = usePathname();
  const initialPathname = useRef(pathname);
  const [visible, setVisible] = useState(true);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const isHome = initialPathname.current === "/";
    let minTimeElapsed = false;
    let videoReady = !isHome;
    let resolved = false;

    const counter = animate(0, 100, {
      duration: MIN_VISIBLE_MS / 1000,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => setCount(Math.round(v)),
    });

    function tryHide() {
      if (!resolved && minTimeElapsed && videoReady) {
        resolved = true;
        setVisible(false);
        window.dispatchEvent(new Event("loader-done"));
        (window as unknown as { __loaderDone?: boolean }).__loaderDone = true;
      }
    }

    const minTimer = setTimeout(() => {
      minTimeElapsed = true;
      tryHide();
    }, MIN_VISIBLE_MS);

    const maxTimer = isHome
      ? setTimeout(() => {
          videoReady = true;
          tryHide();
        }, MAX_WAIT_FOR_VIDEO_MS)
      : null;

    function onVideoReady() {
      videoReady = true;
      tryHide();
    }
    if (isHome) window.addEventListener("hero-video-ready", onVideoReady);

    return () => {
      counter.stop();
      clearTimeout(minTimer);
      if (maxTimer) clearTimeout(maxTimer);
      if (isHome) window.removeEventListener("hero-video-ready", onVideoReady);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="loader"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink-950"
          exit={{ y: "-100%" }}
          transition={{ duration: 1, ease: curtain }}
        >
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center"
          >
            <LionMark size={96} />
            <div className="mt-10 h-px w-32 bg-bone/10">
              <div className="h-full origin-left bg-gold-300/80" style={{ transform: `scaleX(${count / 100})` }} />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
