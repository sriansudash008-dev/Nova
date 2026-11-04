import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import Magnetic from "./Magnetic";
import { scrollToSection } from "../lib/smooth";

const SOCIALS = [
  { label: "Instagram", href: "https://www.instagram.com" },
  { label: "Behance", href: "https://www.behance.net" },
  { label: "Are.na", href: "https://www.are.na" },
];

export default function Footer({ onMakeYours }: { onMakeYours: () => void }) {
  const [time, setTime] = useState("");

  useEffect(() => {
    const update = () =>
      setTime(
        new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          timeZone: "Europe/Berlin",
        }).format(new Date())
      );
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <footer id="contact" className="relative overflow-hidden border-t border-ivory/10">
      <div className="px-6 pb-10 pt-28 md:px-10 md:pt-40">
        <div className="mb-14 flex items-center justify-between text-[11px] uppercase tracking-[0.35em] text-smoke md:mb-20">
          <span className="flex items-center gap-3">
            <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-acid" />
            Have an impossible idea?
          </span>
          <span>( Contact )</span>
        </div>

        <div className="relative flex flex-col items-start gap-10 md:flex-row md:items-center md:justify-between">
          <motion.button
            onClick={onMakeYours}
            className="group relative text-left font-display font-extrabold uppercase leading-[0.9] tracking-tight"
            style={{ fontSize: "clamp(3.2rem, 11vw, 11rem)" }}
            initial={{ opacity: 0, y: 60 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-10%" }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            data-cursor="link"
            aria-label="Start your project"
          >
            <span className="text-stroke transition-all duration-500 group-hover:[-webkit-text-stroke-color:#c8ff2e]">
              Make
            </span>{" "}
            <span className="text-ivory transition-colors duration-500 group-hover:text-acid">
              yours
            </span>
            <span className="absolute -bottom-4 left-0 font-body text-[11px] font-normal normal-case tracking-[0.35em] text-smoke md:-bottom-6">
              Launch your project brief — 3 questions, 60 seconds
            </span>
          </motion.button>

          <Magnetic strength={0.4}>
            <motion.button
              onClick={onMakeYours}
              className="relative flex h-28 w-28 items-center justify-center rounded-full border border-acid/60 transition-colors duration-500 hover:bg-acid/10 md:h-40 md:w-40"
              initial={{ opacity: 0, scale: 0.5 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
              data-cursor="link"
              aria-label="Open the project brief"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0"
              >
                <span className="absolute left-1/2 top-2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-acid" />
              </motion.div>
              <ArrowUpRight className="text-acid" size={34} />
            </motion.button>
          </Magnetic>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-10 border-t border-ivory/10 px-6 py-10 text-[11px] uppercase tracking-[0.3em] text-smoke md:grid-cols-4 md:px-10">
        <div className="flex flex-col items-start gap-2">
          <span className="mb-1 text-ivory">Sitemap</span>
          {[
            ["Index", "#top"],
            ["Studio", "#studio"],
            ["Works", "#works"],
          ].map(([label, target]) => (
            <button
              key={label}
              onClick={() => scrollToSection(target)}
              className="link-sweep w-fit text-left"
              data-cursor="link"
            >
              {label}
            </button>
          ))}
          <button
            onClick={onMakeYours}
            className="link-sweep w-fit text-left text-acid"
            data-cursor="link"
          >
            Make yours
          </button>
        </div>
        <div className="flex flex-col items-start gap-2">
          <span className="mb-1 text-ivory">Socials</span>
          {SOCIALS.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noreferrer"
              className="link-sweep w-fit"
              data-cursor="link"
            >
              {s.label}
            </a>
          ))}
        </div>
        <div className="flex flex-col gap-2">
          <span className="mb-1 text-ivory">Direct line</span>
          <a href="mailto:hi@nova.studio" className="link-sweep w-fit" data-cursor="link">
            hi@nova.studio
          </a>
          <a href="tel:+49300000000" className="link-sweep w-fit" data-cursor="link">
            +49 30 000 0000
          </a>
          <span>Berlin — Earth</span>
        </div>
        <div className="flex flex-col gap-2">
          <span className="mb-1 text-ivory">Local time</span>
          <span className="tabular-nums text-acid">{time || "00:00:00"}</span>
          <span>CET — Berlin</span>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-ivory/10 px-6 py-6 text-[10px] uppercase tracking-[0.3em] text-smoke md:px-10">
        <span>© 2026 NOVA® Studio</span>
        <span className="hidden md:block">Made on Earth — rendered elsewhere</span>
        <button
          onClick={() => scrollToSection(0)}
          className="flex items-center gap-2 transition-colors duration-300 hover:text-acid"
          data-cursor="link"
        >
          Back to top
          <ArrowUp size={14} />
        </button>
      </div>
    </footer>
  );
}
