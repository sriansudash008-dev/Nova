import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useScroll, useTransform, type MotionValue } from "framer-motion";

const TEXT =
  "NOVA is a small team of designers, engineers and dreamers. We blur the line between art and code — building brands, websites and film that refuse to be ignored. No templates. No safe choices. Only work that moves people.";

function Word({
  children,
  progress,
  range,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  const y = useTransform(progress, range, [8, 0]);
  return (
    <motion.span style={{ opacity, y }} className="inline-block">
      {children}&nbsp;
    </motion.span>
  );
}

function Counter({ value, suffix, label }: { value: number; suffix: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px" });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value]);

  return (
    <div ref={ref} className="flex flex-col gap-2 border-l border-ivory/15 pl-5 md:pl-8">
      <span className="font-display font-extrabold leading-none text-ivory" style={{ fontSize: "clamp(2.4rem, 6vw, 5rem)" }}>
        {display}
        <span className="text-acid">{suffix}</span>
      </span>
      <span className="text-[11px] uppercase tracking-[0.3em] text-smoke">{label}</span>
    </div>
  );
}

export default function Manifesto() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.45"],
  });

  const words = TEXT.split(" ");

  return (
    <section id="studio" className="relative px-6 py-28 md:px-10 md:py-44">
      <div className="mb-12 flex items-center justify-between text-[11px] uppercase tracking-[0.35em] text-smoke md:mb-16">
        <span className="flex items-center gap-3">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-acid" />
          The studio
        </span>
        <span>( 02 )</span>
      </div>

      <div ref={ref} className="mx-auto max-w-5xl">
        <p
          className="font-display font-bold uppercase leading-[1.15] tracking-tight text-ivory"
          style={{ fontSize: "clamp(1.5rem, 3.4vw, 3.1rem)" }}
        >
          {words.map((word, i) => (
            <Word
              key={i}
              progress={scrollYProgress}
              range={[i / words.length, Math.min(1, (i + 4) / words.length)]}
            >
              {word}
            </Word>
          ))}
        </p>
      </div>

      <div className="mx-auto mt-20 grid max-w-5xl grid-cols-2 gap-10 md:mt-28 md:grid-cols-4">
        <Counter value={16} suffix="" label="Intl. awards" />
        <Counter value={120} suffix="+" label="Projects shipped" />
        <Counter value={9} suffix="" label="Countries reached" />
        <Counter value={7} suffix="yrs" label="Of controlled chaos" />
      </div>
    </section>
  );
}
