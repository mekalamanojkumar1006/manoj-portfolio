"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { SERVICES } from "./data";
import { easeEditorial } from "./tokens";

// Total ≤ 2.3s. Beat windows per §11. Curtain exit reveals the real page beneath.
interface Props {
  onDone: () => void;
}

export default function Loader({ onDone }: Props) {
  const [exiting, setExiting] = useState(false);
  const [flash, setFlash] = useState(-1); // which service name is flashing (beat 4)

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    // Beat 4 — names flash in sequence, 165ms each, starting at 940ms.
    SERVICES.forEach((_, i) => {
      timers.push(setTimeout(() => setFlash(i), 940 + i * 165));
    });
    // Beat 5 — curtain exit at 1600ms; unmount after it finishes (~2300ms).
    timers.push(setTimeout(() => setExiting(true), 1600));
    timers.push(setTimeout(onDone, 2300));
    return () => timers.forEach(clearTimeout);
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-200 flex flex-col items-center justify-center bg-white px-6"
      initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
      animate={exiting ? { clipPath: "inset(0% 0% 100% 0%)" } : { clipPath: "inset(0% 0% 0% 0%)" }}
      transition={{ duration: 0.7, ease: easeEditorial }}
    >
      <div className="w-full max-w-187 text-center">
        {/* Beat 1 — eyebrow */}
        <motion.p
          className="font-hand text-[clamp(16px,2.2vw,20px)] tracking-[1px] text-eyebrow"
          initial={{ opacity: 0, rotate: -1.5 }}
          animate={{ opacity: 1, rotate: 0 }}
          transition={{ duration: 0.18, ease: easeEditorial }}
        >
          Services I offer
        </motion.p>

        {/* Beats 2 & 3 — the two headline lines rise in */}
        <h2 className="mt-4 font-sans text-[clamp(40px,7.5vw,80px)] font-bold leading-[0.98] tracking-[-0.022em] text-black">
          <span className="block overflow-hidden">
            <motion.span
              className="block"
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.38, ease: easeEditorial, delay: 0.18 }}
            >
              Turning heads and
            </motion.span>
          </span>
          <span className="block overflow-hidden">
            <motion.span
              className="block"
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.38, ease: easeEditorial, delay: 0.56 }}
            >
              conquering hearts
            </motion.span>
          </span>
        </h2>

        {/* Beat 4 — names flash in sequence with a tiny thumbnail crossfade behind */}
        <div className="relative mt-8 flex h-12 items-center justify-center">
          {SERVICES.map((s, i) => (
            <motion.span
              key={s.id}
              className="absolute font-sans text-[22px] font-medium tracking-[-0.02em] text-black"
              initial={{ opacity: 0, y: 8 }}
              animate={flash === i ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.16, ease: easeEditorial }}
            >
              {s.title}
            </motion.span>
          ))}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute -z-10 h-10 w-10 opacity-30"
            key={flash}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: flash >= 0 ? 0.3 : 0, scale: 1 }}
            transition={{ duration: 0.16 }}
          >
            <Image src="/brand-illustration.png" alt="" fill sizes="40px" className="object-contain" />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
