"use client";

import { motion } from "framer-motion";

/** A hairline that draws itself across (or down) when it scrolls into view, like a pen stroke on a drawing. */
export function DrawLine({
  className = "",
  vertical = false,
  delay = 0,
  origin = "left",
}: {
  className?: string;
  vertical?: boolean;
  delay?: number;
  origin?: "left" | "right" | "center";
}) {
  return (
    <motion.span
      aria-hidden="true"
      className={`block ${vertical ? "w-px" : "h-px"} bg-bone/15 ${className}`}
      style={{ transformOrigin: vertical ? "top" : origin }}
      initial={vertical ? { scaleY: 0 } : { scaleX: 0 }}
      whileInView={vertical ? { scaleY: 1 } : { scaleX: 1 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ duration: 1.6, delay, ease: [0.76, 0, 0.24, 1] }}
    />
  );
}
