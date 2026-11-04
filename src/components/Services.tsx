import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const SERVICES = [
  {
    id: "01",
    title: "Art Direction",
    desc: "Visual worlds, campaign imagery and creative concepts with a distinct point of view.",
    tags: ["Concept", "Imagery", "Worlds"],
  },
  {
    id: "02",
    title: "Digital Design",
    desc: "Award-calibre websites, interfaces and design systems engineered to feel effortless.",
    tags: ["Web", "Product", "Systems"],
  },
  {
    id: "03",
    title: "Motion & 3D",
    desc: "CGI, animation and interactive scenes that give brands a pulse across every screen.",
    tags: ["CGI", "WebGL", "Film"],
  },
  {
    id: "04",
    title: "Development",
    desc: "Creative code and headless builds — fast, accessible and impossible to template.",
    tags: ["Front-end", "Shaders", "CMS"],
  },
];

export default function Services({
  onMakeYours,
}: {
  onMakeYours: (service: string) => void;
}) {
  return (
    <section className="relative py-28 md:py-40">
      <div className="mb-14 flex items-center justify-between px-6 text-[11px] uppercase tracking-[0.35em] text-smoke md:mb-20 md:px-10">
        <span className="flex items-center gap-3">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-acid" />
          Capabilities
        </span>
        <span>( Click one to start )</span>
      </div>

      <div className="border-t border-ivory/10">
        {SERVICES.map((s, i) => (
          <motion.button
            key={s.id}
            onClick={() => onMakeYours(s.title)}
            className="group relative block w-full overflow-hidden border-b border-ivory/10 text-left"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-10%" }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: i * 0.08 }}
            data-cursor="link"
            aria-label={`Start a ${s.title} project`}
          >
            {/* acid fill */}
            <div className="absolute inset-0 translate-y-full bg-acid transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-y-0" />

            <div className="relative z-10 grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-3 px-6 py-8 transition-colors duration-500 group-hover:text-ink md:grid-cols-[80px_1fr_1fr_auto] md:items-center md:gap-x-10 md:px-10 md:py-10">
              <span className="text-[11px] tracking-[0.3em] text-smoke transition-colors duration-500 group-hover:text-ink/70">
                /{s.id}
              </span>
              <h3
                className="font-display font-extrabold uppercase leading-none tracking-tight"
                style={{ fontSize: "clamp(1.9rem, 5vw, 4.2rem)" }}
              >
                {s.title}
              </h3>
              <p className="col-span-2 max-w-md text-sm leading-relaxed text-smoke transition-colors duration-500 group-hover:text-ink/80 md:col-span-1">
                {s.desc}
              </p>
              <div className="hidden items-center gap-2 md:flex">
                {s.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-ivory/20 px-3 py-1 text-[10px] uppercase tracking-[0.25em] text-smoke transition-colors duration-500 group-hover:border-ink/30 group-hover:text-ink/80"
                  >
                    {t}
                  </span>
                ))}
                <ArrowRight
                  size={22}
                  className="ml-2 -translate-x-2 opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100"
                />
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      <p className="px-6 pt-10 text-[11px] uppercase tracking-[0.35em] text-smoke md:px-10">
        Every engagement is bespoke — tap a capability and it arrives pre-filled in your brief.
      </p>
    </section>
  );
}
