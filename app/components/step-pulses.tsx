"use client";

import { motion, useReducedMotion } from "motion/react";

const COLORS = ["var(--graphics-1)", "var(--graphics-2)", "var(--graphics-3)", "var(--graphics-4)"];

/**
 * Vertical connector between run steps. While a step runs, one glowing pulse per in-flight
 * task travels down the line (same idea as dasdk's circuit-animation: few particles, so
 * SVG/DOM + Motion is fine here). Static line when idle or with reduced motion.
 */
export function StepConnector({ pulses, done }: { pulses: number; done: boolean }) {
  const reduce = useReducedMotion();
  return (
    <div className="relative ml-[15px] h-8 w-px">
      <div className={done ? "absolute inset-0 bg-success/60" : "absolute inset-0 bg-border"} />
      {!reduce &&
        Array.from({ length: pulses }).map((_, i) => {
          const color = COLORS[i % COLORS.length];
          return (
            <motion.span
              key={i}
              className="absolute left-1/2 size-1.5 -translate-x-1/2 rounded-full"
              style={{ background: color, boxShadow: `0 0 6px 1px ${color}` }}
              initial={{ top: "-10%", opacity: 0 }}
              animate={{ top: ["-10%", "100%"], opacity: [0, 1, 0] }}
              transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.27, ease: "linear" }}
            />
          );
        })}
    </div>
  );
}
