import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Plus } from "lucide-react";
import { PROJECTS, type Project } from "../data/projects";

function ProjectCard({
  p,
  index,
  onOpen,
}: {
  p: Project;
  index: number;
  onOpen: (p: Project) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const imgY = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  return (
    <motion.article
      ref={ref}
      className={`group ${p.span} ${p.offset ?? ""}`}
      initial={{ opacity: 0, y: 70 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8%" }}
      transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: (index % 2) * 0.12 }}
    >
      <div
        className={`relative overflow-hidden rounded-sm ${p.ratio}`}
        data-cursor="view"
        role="button"
        tabIndex={0}
        aria-label={`Open ${p.title}`}
        onClick={() => onOpen(p)}
        onKeyDown={(e) => {
          if (e.key === "Enter") onOpen(p);
        }}
      >
        <motion.img
          src={p.img}
          alt={p.title}
          className="absolute inset-0 h-[116%] w-full object-cover"
          style={{ y: imgY }}
        />
        <div className="absolute inset-0 bg-ink/20 transition-opacity duration-700 group-hover:opacity-0" />
        <span className="absolute left-4 top-4 rounded-full border border-ivory/25 bg-ink/40 px-3 py-1 text-[10px] uppercase tracking-[0.3em] text-ivory backdrop-blur-md">
          {p.year}
        </span>
      </div>

      <div
        className="mt-5 flex items-start justify-between border-t border-ivory/15 pt-4"
        data-cursor="link"
        onClick={() => onOpen(p)}
      >
        <div>
          <h3 className="font-display text-xl font-bold uppercase tracking-tight text-ivory transition-colors duration-300 group-hover:text-acid md:text-2xl">
            {p.title}
          </h3>
          <p className="mt-1 text-[11px] uppercase tracking-[0.3em] text-smoke">
            {p.client} — {p.category}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[11px] tracking-[0.3em] text-smoke">{p.id}</span>
          <ArrowUpRight
            size={20}
            className="text-smoke transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-acid"
          />
        </div>
      </div>
    </motion.article>
  );
}

export default function Works({
  onOpen,
  onMakeYours,
}: {
  onOpen: (p: Project) => void;
  onMakeYours: () => void;
}) {
  const headerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: headerRef,
    offset: ["start end", "end start"],
  });
  const x = useTransform(scrollYProgress, [0, 1], ["6%", "-6%"]);

  return (
    <section id="works" className="relative py-28 md:py-40">
      <div className="mb-14 flex items-center justify-between px-6 text-[11px] uppercase tracking-[0.35em] text-smoke md:mb-20 md:px-10">
        <span className="flex items-center gap-3">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-acid" />
          Selected works
        </span>
        <span>( 04 + you )</span>
      </div>

      <motion.div ref={headerRef} style={{ x }} className="mb-16 md:mb-24">
        <h2 className="whitespace-nowrap px-6 font-display font-extrabold uppercase leading-none md:px-10">
          <span className="text-ivory" style={{ fontSize: "clamp(1.75rem, 8vw, 8rem)" }}>
            Beyond{" "}
          </span>
          <span className="text-stroke" style={{ fontSize: "clamp(1.75rem, 8vw, 8rem)" }}>
            Reality
          </span>
        </h2>
      </motion.div>

      <div className="grid grid-cols-1 gap-x-8 gap-y-16 px-6 md:grid-cols-12 md:gap-y-8 md:px-10">
        {PROJECTS.map((p, i) => (
          <ProjectCard key={p.id} p={p} index={i} onOpen={onOpen} />
        ))}

        {/* Claim the fifth slot */}
        <motion.button
          onClick={onMakeYours}
          className="group relative overflow-hidden rounded-sm border border-dashed border-ivory/25 px-6 py-16 text-center transition-colors duration-500 hover:border-acid md:col-span-12 md:py-24"
          initial={{ opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          data-cursor="link"
          aria-label="Start your own project"
        >
          <div className="absolute inset-0 translate-y-full bg-acid transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-y-0" />
          <span className="relative z-10 flex flex-col items-center gap-4 text-smoke transition-colors duration-500 group-hover:text-ink">
            <Plus
              size={38}
              className="transition-transform duration-500 group-hover:rotate-90"
            />
            <span
              className="font-display font-extrabold uppercase leading-none"
              style={{ fontSize: "clamp(1.8rem, 5vw, 4.5rem)" }}
            >
              This slot is empty
            </span>
            <span className="text-[11px] uppercase tracking-[0.35em]">
              Make yours — claim project № 05
            </span>
          </span>
        </motion.button>
      </div>
    </section>
  );
}
