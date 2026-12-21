"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";

/** Page transition: the new page fades and eases up into place on each navigation. */
export default function Template({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Keep the smooth-scroll engine in step with the browser's jump to the
    // top of the new page (otherwise it can ease back to the old position).
    if (!window.location.hash) {
      (window as unknown as { __lenis?: { scrollTo: (y: number, o: { immediate: boolean }) => void } }).__lenis?.scrollTo(0, { immediate: true });
    }
  }, []);

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
      {children}
    </motion.div>
  );
}
