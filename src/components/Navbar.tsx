import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { scrollToSection } from "../lib/smooth";

const LINKS = [
  { label: "Index", target: "#top", index: "01" },
  { label: "Studio", target: "#studio", index: "02" },
  { label: "Works", target: "#works", index: "03" },
  { label: "Contact", target: "#contact", index: "04" },
];

const SOCIALS = [
  { label: "Instagram", href: "https://www.instagram.com" },
  { label: "X", href: "https://www.x.com" },
  { label: "Dribbble", href: "https://www.dribbble.com" },
];

export default function Navbar({
  ready,
  onMakeYours,
  user,
  onLogout,
}: {
  ready: boolean;
  onMakeYours: () => void;
  user?: { name: string; email: string } | null;
  onLogout?: () => void;
}) {
  const [open, setOpen] = useState(false);

  const go = (target: string) => {
    setOpen(false);
    setTimeout(() => scrollToSection(target), open ? 500 : 0);
  };

  const makeYours = () => {
    setOpen(false);
    setTimeout(onMakeYours, open ? 450 : 0);
  };

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-[80] flex items-center justify-between px-6 py-5 md:px-10"
        initial={{ y: -80, opacity: 0 }}
        animate={ready ? { y: 0, opacity: 1 } : {}}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
      >
        <button
          onClick={() => go("#top")}
          className="font-display text-lg font-extrabold tracking-tight text-ivory mix-blend-difference"
          data-cursor="link"
        >
          NOVA<span className="text-acid">®</span>
        </button>

        <button
          onClick={makeYours}
          className="link-sweep hidden items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-smoke transition-colors duration-300 hover:text-ivory lg:flex"
          data-cursor="link"
        >
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-acid" />
          Open for commissions
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={makeYours}
            className="group flex h-11 items-center gap-2 rounded-full bg-acid px-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-ink transition-all duration-500 hover:bg-ivory md:px-6"
            data-cursor="link"
          >
            Make yours
            <ArrowUpRight
              size={15}
              className="transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </button>

          <button
            onClick={() => setOpen((v) => !v)}
            className="relative z-[95] flex h-11 items-center gap-3 rounded-full border border-ivory/20 px-5 text-[11px] uppercase tracking-[0.3em] text-ivory backdrop-blur-md transition-colors duration-500 hover:border-acid hover:bg-acid hover:text-ink"
            data-cursor="link"
          >
            {open ? "Close" : "Menu"}
            <span className="flex flex-col gap-1">
              <motion.span
                className="block h-px w-5 bg-current"
                animate={open ? { rotate: 45, y: 2.5 } : { rotate: 0, y: 0 }}
              />
              <motion.span
                className="block h-px w-5 bg-current"
                animate={open ? { rotate: -45, y: -2.5 } : { rotate: 0, y: 0 }}
              />
            </span>
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.nav
            className="fixed inset-0 z-[85] flex flex-col justify-between overflow-y-auto bg-coal px-6 pb-8 pt-28 md:px-10"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="flex flex-col">
              {LINKS.map((l, i) => (
                <div key={l.label} className="overflow-hidden border-b border-ivory/10">
                  <motion.button
                    onClick={() => go(l.target)}
                    className="group flex w-full items-baseline gap-5 py-3 text-left md:py-4"
                    initial={{ y: "110%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "110%", transition: { duration: 0.4, delay: 0.05 * (LINKS.length - i) } }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.25 + i * 0.07 }}
                    data-cursor="link"
                  >
                    <span className="text-[11px] tracking-[0.3em] text-acid">{l.index}</span>
                    <span
                      className="font-display font-extrabold uppercase leading-none text-ivory transition-all duration-500 group-hover:translate-x-4 group-hover:text-acid"
                      style={{ fontSize: "clamp(2.4rem, 7vw, 6rem)" }}
                    >
                      {l.label}
                    </span>
                    <ArrowUpRight
                      className="ml-auto shrink-0 text-smoke opacity-0 transition-all duration-500 group-hover:text-acid group-hover:opacity-100"
                      size={28}
                    />
                  </motion.button>
                </div>
              ))}

              {/* Make yours — featured entry */}
              <div className="overflow-hidden border-b border-acid/30">
                <motion.button
                  onClick={makeYours}
                  className="group flex w-full items-baseline gap-5 py-3 text-left md:py-4"
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "110%", transition: { duration: 0.4 } }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.25 + LINKS.length * 0.07 }}
                  data-cursor="link"
                >
                  <span className="text-[11px] tracking-[0.3em] text-acid">05</span>
                  <span
                    className="flex items-center gap-4 font-display font-extrabold uppercase leading-none text-acid transition-all duration-500 group-hover:translate-x-4"
                    style={{ fontSize: "clamp(2.4rem, 7vw, 6rem)" }}
                  >
                    Make yours
                    <Sparkles className="shrink-0" size={30} />
                  </span>
                  <span className="ml-auto hidden text-[10px] uppercase tracking-[0.3em] text-smoke md:block">
                    Start a project
                  </span>
                </motion.button>
              </div>
            </div>

            <motion.div
              className="flex flex-wrap items-end justify-between gap-6 pt-8 text-[11px] uppercase tracking-[0.3em] text-smoke"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
            >
              <div className="flex flex-col gap-1">
                <span className="text-ivory">New business</span>
                <a href="mailto:hi@nova.studio" className="link-sweep w-fit" data-cursor="link">
                  hi@nova.studio
                </a>
              </div>
              <div className="flex gap-6">
                {SOCIALS.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    className="link-sweep"
                    data-cursor="link"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
              {user && (
                <div className="flex flex-col gap-1">
                  <span className="text-ivory">Signed in</span>
                  <span className="max-w-[200px] truncate text-acid">{user.email}</span>
                  <button
                    onClick={() => {
                      setOpen(false);
                      onLogout?.();
                    }}
                    className="link-sweep w-fit text-left text-smoke transition-colors hover:text-ivory"
                    data-cursor="link"
                  >
                    Sign out
                  </button>
                </div>
              )}
              <span>© 2026 — All unreal</span>
            </motion.div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
