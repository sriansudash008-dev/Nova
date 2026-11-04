import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export default function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState<"default" | "view" | "link">("default");

  const mx = useMotionValue(-100);
  const my = useMotionValue(-100);
  const ringX = useSpring(mx, { stiffness: 260, damping: 26, mass: 0.6 });
  const ringY = useSpring(my, { stiffness: 260, damping: 26, mass: 0.6 });
  const dotX = useSpring(mx, { stiffness: 1200, damping: 60, mass: 0.2 });
  const dotY = useSpring(my, { stiffness: 1200, damping: 60, mass: 0.2 });

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    setEnabled(true);

    const move = (e: MouseEvent) => {
      mx.set(e.clientX);
      my.set(e.clientY);
      const t = e.target as HTMLElement | null;
      if (!t) return;
      if (t.closest("[data-cursor='view']")) setHovering("view");
      else if (t.closest("a, button, [data-cursor='link']")) setHovering("link");
      else setHovering("default");
    };

    window.addEventListener("mousemove", move, { passive: true });
    return () => window.removeEventListener("mousemove", move);
  }, [mx, my]);

  if (!enabled) return null;

  return (
    <>
      {/* trailing ring / view badge */}
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[110] flex items-center justify-center"
        style={{ x: ringX, y: ringY, translateX: "-50%", translateY: "-50%" }}
      >
        <motion.div
          className="flex items-center justify-center rounded-full"
          animate={{
            width: hovering === "view" ? 92 : hovering === "link" ? 56 : 36,
            height: hovering === "view" ? 92 : hovering === "link" ? 56 : 36,
            backgroundColor:
              hovering === "view" ? "rgba(200,255,46,1)" : "rgba(200,255,46,0)",
            borderColor:
              hovering === "view" ? "rgba(200,255,46,0)" : "rgba(242,239,233,0.45)",
          }}
          transition={{ type: "spring", stiffness: 320, damping: 24 }}
          style={{ borderWidth: 1, borderStyle: "solid" }}
        >
          <motion.span
            className="text-[10px] font-semibold uppercase tracking-[0.25em] text-ink"
            animate={{ opacity: hovering === "view" ? 1 : 0, scale: hovering === "view" ? 1 : 0.5 }}
            transition={{ duration: 0.25 }}
          >
            View
          </motion.span>
        </motion.div>
      </motion.div>

      {/* precise dot */}
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[111]"
        style={{ x: dotX, y: dotY, translateX: "-50%", translateY: "-50%" }}
      >
        <motion.div
          className="rounded-full bg-ivory"
          animate={{
            width: hovering === "view" ? 0 : 6,
            height: hovering === "view" ? 0 : 6,
            opacity: hovering === "view" ? 0 : 1,
          }}
        />
      </motion.div>
    </>
  );
}
