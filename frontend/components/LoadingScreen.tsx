"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, animate } from "framer-motion";
import { LionMark } from "./LionMark";

const curtain = [0.76, 0, 0.24, 1] as const;

// Kept short, and never tied to the hero video: the hero shows a still from
// the film until the video itself is ready to play.
const VISIBLE_MS = 900;

/**
 * Opening sequence: the lion mark fades in over a thin rule that fills, then
 * the whole screen lifts away. Fires "loader-done" so the hero can time its
 * own entrance to that moment.
 */
export function LoadingScreen() {
  const [visible, setVisible] = useState(true);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const counter = animate(0, 100, {
      duration: VISIBLE_MS / 1000,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => setCount(Math.round(v)),
    });
    const timer = setTimeout(() => {
      setVisible(false);
      (window as unknown as { __loaderDone?: boolean }).__loaderDone = true;
      window.dispatchEvent(new Event("loader-done"));
    }, VISIBLE_MS);

    return () => {
      counter.stop();
      clearTimeout(timer);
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
