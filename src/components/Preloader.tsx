import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function Preloader({ onDone }: { onDone: () => void }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let raf: number;
    const start = performance.now();
    const duration = 2100;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      // ease with a plateaus-y curve
      const eased = p < 0.6 ? p * 1.2 : 0.72 + (p - 0.6) * 0.7;
      setCount(Math.round(Math.min(1, eased) * 100));
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setCount(100);
        setTimeout(onDone, 350);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[120] flex flex-col justify-between overflow-hidden bg-ink px-6 py-6 md:px-10 md:py-8"
      exit={{ y: "-100%", transition: { duration: 0.9, ease: [0.76, 0, 0.24, 1] } }}
    >
      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.3em] text-smoke">
        <span className="font-display text-base font-extrabold tracking-tight text-ivory">
          NOVA<span className="text-acid">®</span>
        </span>
        <span>Loading reality</span>
      </div>

      <div className="relative flex flex-1 items-center justify-center">
        <motion.span
          className="font-display font-extrabold leading-none text-ivory"
          style={{ fontSize: "clamp(5rem, 18vw, 16rem)" }}
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}
        >
          {count}
          <span className="text-acid">%</span>
        </motion.span>
      </div>

      <div className="flex items-end justify-between">
        <div className="h-px w-full max-w-xs bg-ivory/10">
          <motion.div
            className="h-px bg-acid"
            style={{ width: `${count}%` }}
            transition={{ ease: "linear" }}
          />
        </div>
        <span className="pl-6 text-[11px] uppercase tracking-[0.3em] text-smoke">
          EST. 2019 — Everywhere
        </span>
      </div>
    </motion.div>
  );
}
