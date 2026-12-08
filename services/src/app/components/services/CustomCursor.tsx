"use client";

import { motion, type MotionValue } from "motion/react";
import { easeEditorial } from "./tokens";

export type CursorVariant = "idle" | "row" | "preview";

const LABEL: Record<CursorVariant, string> = {
  idle: "",
  row: "View service",
  preview: "Open",
};

interface Props {
  x: MotionValue<number>; // spring-smoothed clientX
  y: MotionValue<number>; // spring-smoothed clientY
  variant: CursorVariant; // low-frequency React state (swaps on enter/leave only)
  visible: boolean;
}

// Position tracks per-frame via motion values; the label swaps only on enter/leave.
export default function CustomCursor({ x, y, variant, visible }: Props) {
  const isPill = variant !== "idle";

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-100 -translate-x-1/2 -translate-y-1/2"
      style={{ x, y }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.2 }}
    >
      <motion.div
        className="flex items-center justify-center whitespace-nowrap rounded-full bg-black text-white"
        animate={{
          width: isPill ? "auto" : 12,
          height: isPill ? 34 : 12,
          paddingLeft: isPill ? 16 : 0,
          paddingRight: isPill ? 16 : 0,
        }}
        transition={{ duration: 0.24, ease: easeEditorial }}
      >
        <motion.span
          className="text-[13px] font-medium leading-none"
          animate={{ opacity: isPill ? 1 : 0 }}
          transition={{ duration: 0.15 }}
        >
          {LABEL[variant]}
        </motion.span>
      </motion.div>
    </motion.div>
  );
}
