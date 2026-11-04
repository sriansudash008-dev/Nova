import { useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import Magnetic from "./Magnetic";
import type { Project } from "../data/projects";

export default function ProjectModal({
  project,
  onClose,
  onMakeYours,
}: {
  project: Project;
  onClose: () => void;
  onMakeYours: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <motion.div className="fixed inset-0 z-[105] flex items-center justify-center p-4 md:p-8">
      {/* backdrop */}
      <motion.button
        aria-label="Close project"
        className="absolute inset-0 bg-ink/80 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        onClick={onClose}
      />

      {/* panel */}
      <motion.div
        className="relative z-10 grid max-h-[88svh] w-full max-w-6xl overflow-y-auto rounded-sm border border-ivory/10 bg-coal md:grid-cols-2 md:overflow-hidden"
        initial={{ y: 80, opacity: 0, scale: 0.96 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 60, opacity: 0, scale: 0.97 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="relative h-64 overflow-hidden md:h-auto md:min-h-[560px]">
          <motion.img
            src={project.img}
            alt={project.title}
            className="absolute inset-0 h-full w-full object-cover"
            initial={{ scale: 1.15 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-coal/70 via-transparent to-transparent md:bg-gradient-to-r" />
        </div>

        <div className="flex flex-col gap-6 p-6 md:p-10">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-[0.35em] text-acid">
              ( {project.id} — 04 )
            </span>
            <button
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-ivory/20 text-ivory transition-colors duration-300 hover:bg-ivory hover:text-ink"
              aria-label="Close"
              data-cursor="link"
            >
              <X size={16} />
            </button>
          </div>

          <h3
            className="font-display font-extrabold uppercase leading-[0.95] text-ivory"
            style={{ fontSize: "clamp(2.2rem, 4.5vw, 4.2rem)" }}
          >
            {project.title}
          </h3>

          <div className="grid grid-cols-3 gap-4 border-y border-ivory/10 py-4 text-[10px] uppercase tracking-[0.25em]">
            <div className="flex flex-col gap-1">
              <span className="text-smoke">Client</span>
              <span className="text-ivory">{project.client}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-smoke">Year</span>
              <span className="text-ivory">{project.year}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-smoke">Field</span>
              <span className="text-ivory">{project.category}</span>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-ivory/75">{project.desc}</p>

          <div className="flex flex-wrap gap-2">
            {project.tags.map((t) => (
              <span
                key={t}
                className="rounded-full border border-ivory/20 px-3 py-1 text-[10px] uppercase tracking-[0.25em] text-smoke"
              >
                {t}
              </span>
            ))}
          </div>

          <div className="mt-auto flex items-center justify-between gap-4 pt-4">
            <Magnetic strength={0.3}>
              <button
                onClick={onMakeYours}
                className="flex items-center gap-3 rounded-full bg-acid px-7 py-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-ink transition-transform duration-300 hover:scale-[1.04]"
                data-cursor="link"
              >
                Make yours
                <ArrowUpRight size={16} />
              </button>
            </Magnetic>
            <span className="text-[10px] uppercase tracking-[0.3em] text-smoke">
              Esc to close
            </span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
