import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimation } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Loader2, Send, X } from "lucide-react";
import Magnetic from "./Magnetic";
import { saveBriefLocal, submitBriefApi } from "../lib/api";

type Brief = {
  name: string;
  description: string;
  email: string;
  services: string[];
};

const SERVICES = ["Art Direction", "Digital Design", "Motion & 3D", "Development"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ease = [0.16, 1, 0.3, 1] as const;

const STEPS = [
  {
    key: "name" as const,
    index: "01",
    label: "Project name",
    question: "Name your universe.",
    hint: "Working titles are more than welcome.",
    placeholder: "e.g. Chrome Couture",
    validate: (v: string) =>
      v.trim().length >= 2 || "Give it at least two characters.",
  },
  {
    key: "description" as const,
    index: "02",
    label: "Project description",
    question: "Describe the dream.",
    hint: "Goals, audience, references — anything living in your head. (⌘/Ctrl + Enter to continue)",
    placeholder: "We're building something that…",
    textarea: true,
    validate: (v: string) =>
      v.trim().length >= 10 || "Tell us a little more — 10 characters minimum.",
  },
  {
    key: "email" as const,
    index: "03",
    label: "Your email",
    question: "Where do we reply?",
    hint: "Real humans answer within 48 hours.",
    placeholder: "you@studio.com",
    email: true,
    validate: (v: string) =>
      EMAIL_RE.test(v.trim()) || "That email doesn't look quite right.",
  },
];

export default function Register({
  onBack,
  initialServices = [],
  token = null,
}: {
  onBack: () => void;
  initialServices?: string[];
  token?: string | null;
}) {
  const [step, setStep] = useState(0);
  const [brief, setBrief] = useState<Brief>({
    name: "",
    description: "",
    email: "",
    services: initialServices,
  });
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");

  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const shake = useAnimation();
  const current = STEPS[step];
  const progress = status === "done" ? 100 : (step / STEPS.length) * 100 + 8;

  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 450);
    return () => clearTimeout(t);
  }, [step]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && status !== "sending") onBack();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onBack, status]);

  const setField = (key: "name" | "description" | "email", value: string) => {
    setBrief((b) => ({ ...b, [key]: value }));
    setError(null);
  };

  const reject = (msg: string) => {
    setError(msg);
    shake.start({ x: [0, -12, 12, -7, 7, 0], transition: { duration: 0.45 } });
  };

  const next = () => {
    const value = brief[current.key];
    const valid = current.validate(value);
    if (valid !== true) return reject(valid as string);
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      submit();
    }
  };

  const submit = () => {
    setStatus("sending");
    saveBriefLocal(brief); // always keep an on-device copy
    const started = Date.now();
    submitBriefApi(brief, token ?? undefined)
      .catch(() => {
        /* backend unreachable — local copy already stored */
      })
      .finally(() => {
        const remaining = Math.max(0, 1500 - (Date.now() - started));
        setTimeout(() => setStatus("done"), remaining);
      });
  };

  const reset = () => {
    setBrief({ name: "", description: "", email: "", services: [] });
    setError(null);
    setStatus("idle");
    setStep(0);
  };

  const toggleService = (s: string) =>
    setBrief((b) => ({
      ...b,
      services: b.services.includes(s)
        ? b.services.filter((x) => x !== s)
        : [...b.services, s],
    }));

  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-ink">
      {/* ghost typographic backdrop */}
      <span
        aria-hidden
        className="text-stroke pointer-events-none absolute -bottom-10 -right-6 select-none font-display font-extrabold uppercase leading-none opacity-[0.06]"
        style={{ fontSize: "clamp(10rem, 30vw, 30rem)" }}
      >
        Brief
      </span>

      {/* header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5 md:px-10">
        <button
          onClick={onBack}
          className="font-display text-lg font-extrabold tracking-tight text-ivory"
          data-cursor="link"
        >
          NOVA<span className="text-acid">®</span>
        </button>
        <span className="text-[11px] uppercase tracking-[0.35em] text-smoke">
          Project brief — 0{Math.min(step + 1, 3)} / 03
        </span>
        <button
          onClick={onBack}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-ivory/20 text-ivory transition-colors duration-300 hover:border-acid hover:bg-acid hover:text-ink"
          aria-label="Close brief"
          data-cursor="link"
        >
          <X size={18} />
        </button>
      </header>

      {/* progress */}
      <div className="relative z-10 mx-6 h-[3px] overflow-hidden rounded-full bg-ivory/10 md:mx-10">
        <motion.div
          className="h-full bg-acid"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.7, ease }}
        />
      </div>

      {/* body */}
      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 py-16">
        <AnimatePresence mode="wait">
          {status === "done" ? (
            <motion.div
              key="done"
              className="flex flex-col items-start gap-8"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.8, ease }}
            >
              <motion.div
                className="flex h-20 w-20 items-center justify-center rounded-full border border-acid text-acid"
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 16, delay: 0.2 }}
              >
                <Check size={34} />
              </motion.div>

              <h2
                className="font-display font-extrabold uppercase leading-[0.95] text-ivory"
                style={{ fontSize: "clamp(2.6rem, 7vw, 5.5rem)" }}
              >
                Brief <span className="text-acid">received.</span>
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-smoke">
                Your project just entered our orbit. We're already sketching —
                expect a reply at the address below within 48 hours.
              </p>

              <div className="w-full divide-y divide-ivory/10 border-y border-ivory/10 text-sm">
                {[
                  ["Project", brief.name || "Untitled"],
                  ["Reply to", brief.email],
                  [
                    "Areas",
                    brief.services.length ? brief.services.join(" · ") : "To be discovered",
                  ],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-6 py-3">
                    <span className="shrink-0 text-[10px] uppercase tracking-[0.3em] text-smoke">
                      {k}
                    </span>
                    <span className="truncate text-right text-ivory">{v}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <Magnetic strength={0.3}>
                  <button
                    onClick={onBack}
                    className="flex items-center gap-3 rounded-full bg-acid px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-ink transition-transform duration-300 hover:scale-[1.03]"
                    data-cursor="link"
                  >
                    Back to reality
                    <ArrowLeft size={16} />
                  </button>
                </Magnetic>
                <button
                  onClick={reset}
                  className="link-sweep text-[11px] uppercase tracking-[0.3em] text-smoke transition-colors hover:text-ivory"
                  data-cursor="link"
                >
                  Draft another brief
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
              transition={{ duration: 0.7, ease }}
            >
              <motion.div animate={shake}>
                <p className="mb-4 text-[11px] uppercase tracking-[0.35em] text-acid">
                  ( {current.index} ) — {current.label}
                </p>
                <h2
                  className="font-display font-extrabold uppercase leading-[0.95] text-ivory"
                  style={{ fontSize: "clamp(2.4rem, 6.5vw, 5rem)" }}
                >
                  {current.question}
                </h2>

                <div className="mt-10">
                  {current.textarea ? (
                    <textarea
                      ref={inputRef as React.RefObject<HTMLTextAreaElement>}
                      value={brief.description}
                      onChange={(e) => setField("description", e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) next();
                      }}
                      placeholder={current.placeholder}
                      rows={4}
                      className="w-full resize-none rounded-none border-b-2 border-ivory/15 bg-transparent py-4 font-display text-2xl font-bold leading-snug text-ivory caret-acid outline-none transition-colors duration-300 placeholder:text-ivory/20 focus:border-acid md:text-3xl"
                    />
                  ) : (
                    <input
                      ref={inputRef as React.RefObject<HTMLInputElement>}
                      type={current.email ? "email" : "text"}
                      value={brief[current.key]}
                      onChange={(e) => setField(current.key, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") next();
                      }}
                      placeholder={current.placeholder}
                      className="w-full rounded-none border-b-2 border-ivory/15 bg-transparent py-4 font-display text-3xl font-bold text-ivory caret-acid outline-none transition-colors duration-300 placeholder:text-ivory/20 focus:border-acid md:text-5xl"
                    />
                  )}

                  <div className="mt-4 flex min-h-6 items-start justify-between gap-4">
                    <p className="text-[11px] uppercase leading-relaxed tracking-[0.25em] text-smoke">
                      {current.hint}
                    </p>
                    <AnimatePresence>
                      {error && (
                        <motion.p
                          className="shrink-0 text-right text-[11px] uppercase tracking-[0.25em] text-[#ff6b5e]"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                        >
                          {error}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {current.email && (
                  <div className="mt-8">
                    <p className="mb-3 text-[10px] uppercase tracking-[0.3em] text-smoke">
                      Also exploring — optional
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {SERVICES.map((s) => {
                        const active = brief.services.includes(s);
                        return (
                          <button
                            key={s}
                            onClick={() => toggleService(s)}
                            aria-pressed={active}
                            className={`rounded-full border px-4 py-2 text-[10px] uppercase tracking-[0.25em] transition-colors duration-300 ${
                              active
                                ? "border-acid bg-acid text-ink"
                                : "border-ivory/20 text-smoke hover:border-ivory/50 hover:text-ivory"
                            }`}
                            data-cursor="link"
                          >
                            {s}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </motion.div>

              {/* controls */}
              <div className="mt-14 flex items-center justify-between">
                {step > 0 ? (
                  <button
                    onClick={() => {
                      setError(null);
                      setStep(step - 1);
                    }}
                    className="flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-smoke transition-colors hover:text-ivory"
                    data-cursor="link"
                  >
                    <ArrowLeft size={15} />
                    Back
                  </button>
                ) : (
                  <span className="text-[11px] uppercase tracking-[0.3em] text-smoke/50">
                    Esc to abort
                  </span>
                )}

                <Magnetic strength={0.3}>
                  <button
                    onClick={next}
                    disabled={status === "sending"}
                    className="flex items-center gap-3 rounded-full bg-acid px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-ink transition-transform duration-300 hover:scale-[1.04] disabled:opacity-70"
                    data-cursor="link"
                  >
                    {status === "sending" ? (
                      <>
                        Transmitting
                        <Loader2 size={16} className="animate-spin" />
                      </>
                    ) : step === STEPS.length - 1 ? (
                      <>
                        Transmit brief
                        <Send size={16} />
                      </>
                    ) : (
                      <>
                        Next
                        <ArrowRight size={16} />
                      </>
                    )}
                  </button>
                </Magnetic>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
