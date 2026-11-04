import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, Globe } from "lucide-react";
import Magnetic from "./Magnetic";
import { scrollToSection } from "../lib/smooth";

const ease = [0.16, 1, 0.3, 1] as const;

export default function Hero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.05, 1.25]);
  const clipPos = useTransform(scrollYProgress, [0, 1], ["50% 35%", "50% 90%"]);
  const fade = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const metaY = useTransform(scrollYProgress, [0, 1], [0, -120]);

  return (
    <section ref={ref} id="top" className="relative flex min-h-svh flex-col overflow-hidden">
      {/* backdrop */}
      <motion.div className="absolute inset-0" style={{ scale: bgScale }}>
        <motion.img
          src="/images/hero.jpg"
          alt=""
          className="h-full w-full object-cover opacity-60"
          style={{ y: bgY }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/80 via-ink/20 to-ink" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/60 via-transparent to-ink/60" />
      </motion.div>

      {/* eyebrow */}
      <motion.div
        className="relative z-10 mt-28 flex items-center justify-between px-6 md:mt-32 md:px-10"
        style={{ opacity: fade }}
      >
        <motion.p
          className="flex items-center gap-3 text-[11px] uppercase tracking-[0.35em] text-smoke"
          initial={{ opacity: 0, y: 24 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9, ease, delay: 0.35 }}
        >
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-acid" />
          Independent design studio
        </motion.p>
        <motion.p
          className="hidden items-center gap-2 text-[11px] uppercase tracking-[0.35em] text-smoke md:flex"
          initial={{ opacity: 0, y: 24 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9, ease, delay: 0.45 }}
        >
          <Globe size={13} className="text-acid" />
          Tokyo — Berlin — Nowhere
        </motion.p>
      </motion.div>

      {/* headline */}
      <motion.div className="relative z-10 px-6 pt-8 md:px-10 md:pt-10" style={{ opacity: fade }}>
        <div className="overflow-hidden">
          <motion.h2
            className="text-stroke font-display font-extrabold uppercase leading-[0.95]"
            style={{ fontSize: "clamp(1.6rem, 4.5vw, 4.5rem)" }}
            initial={{ y: "110%" }}
            animate={ready ? { y: 0 } : {}}
            transition={{ duration: 1, ease, delay: 0.5 }}
          >
            Crafting the unreal —
          </motion.h2>
        </div>
        <div className="mt-1 overflow-hidden md:mt-2">
          <motion.p
            className="max-w-md text-sm leading-relaxed text-smoke md:text-base"
            initial={{ y: "120%" }}
            animate={ready ? { y: 0 } : {}}
            transition={{ duration: 1, ease, delay: 0.62 }}
          >
            We fuse art direction, motion and code into digital experiences that
            feel alive — for brands brave enough to be remembered.
          </motion.p>
        </div>
      </motion.div>

      {/* giant clipped wordmark */}
      <div className="relative z-10 mt-auto px-2 md:px-4">
        <motion.h1
          className="text-image select-none whitespace-nowrap text-center font-display font-extrabold uppercase leading-[0.78] tracking-[-0.03em]"
          style={{
            fontSize: "clamp(4.5rem, 21.5vw, 21rem)",
            backgroundPosition: clipPos,
          }}
          initial={{ clipPath: "inset(100% 0% 0% 0%)", y: 120 }}
          animate={ready ? { clipPath: "inset(0% 0% 0% 0%)", y: 0 } : {}}
          transition={{ duration: 1.3, ease: [0.76, 0, 0.24, 1], delay: 0.7 }}
        >
          NOVA
          <span className="align-top text-[0.22em] text-acid [-webkit-text-fill-color:#c8ff2e]">
            ®
          </span>
        </motion.h1>
      </div>

      {/* bottom meta strip */}
      <motion.div
        className="relative z-10 flex items-end justify-between px-6 pb-8 pt-6 md:px-10"
        style={{ y: metaY, opacity: fade }}
      >
        <motion.div
          className="text-[11px] uppercase leading-relaxed tracking-[0.3em] text-smoke"
          initial={{ opacity: 0 }}
          animate={ready ? { opacity: 1 } : {}}
          transition={{ duration: 1, delay: 1.15 }}
        >
          Est. 2019
          <br />
          Born online, built everywhere
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.6 }}
          animate={ready ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 0.9, ease, delay: 1.25 }}
        >
          <Magnetic strength={0.45}>
            <button
              onClick={() => scrollToSection("#studio")}
              className="flex h-16 w-16 items-center justify-center rounded-full border border-ivory/25 text-ivory transition-colors duration-500 hover:border-acid hover:bg-acid hover:text-ink"
              data-cursor="link"
              aria-label="Scroll down"
            >
              <motion.span
                animate={{ y: [0, 6, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
              >
                <ArrowDown size={20} />
              </motion.span>
            </button>
          </Magnetic>
        </motion.div>

        <motion.div
          className="text-right text-[11px] uppercase leading-relaxed tracking-[0.3em] text-smoke"
          initial={{ opacity: 0 }}
          animate={ready ? { opacity: 1 } : {}}
          transition={{ duration: 1, delay: 1.15 }}
        >
          Scroll
          <br />
          to distort reality
        </motion.div>
      </motion.div>
    </section>
  );
}
