import { useEffect, useState } from "react";
import { AnimatePresence, motion, useAnimation } from "framer-motion";
import { ArrowRight, Loader2, Lock, ShieldCheck } from "lucide-react";
import Magnetic from "./Magnetic";
import {
  ApiError,
  localLogin,
  localSignup,
  loginRequest,
  signupRequest,
  type NovaSession,
} from "../lib/api";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ease = [0.16, 1, 0.3, 1] as const;

type Mode = "login" | "signup";

export default function Auth({ onAuthed }: { onAuthed: (s: NovaSession) => void }) {
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending">("idle");
  const controls = useAnimation();

  useEffect(() => {
    controls.start({
      opacity: 1,
      y: 0,
      transition: { duration: 0.9, ease: [...ease], delay: 0.15 },
    });
  }, [controls]);

  const reject = (msg: string) => {
    setError(msg);
    setStatus("idle");
    controls.start({ x: [0, -12, 12, -7, 7, 0], transition: { duration: 0.45 } });
  };

  const validate = (): string | null => {
    if (mode === "signup" && name.trim().length < 2)
      return "Tell us your name — two characters minimum.";
    if (!EMAIL_RE.test(email.trim())) return "That email doesn't look quite right.";
    if (password.length < 6) return "Password must be at least 6 characters.";
    return null;
  };

  const submit = async () => {
    if (status === "sending") return;
    const err = validate();
    if (err) return reject(err);

    setStatus("sending");
    setError(null);
    const started = Date.now();

    try {
      let session: NovaSession;
      const creds = { email, password };

      try {
        session =
          mode === "login"
            ? await loginRequest(creds)
            : await signupRequest({ name, email, password });
      } catch (e) {
        // Real API errors (401/409/400…) — surface them to the user.
        if (e instanceof ApiError && e.status !== 0) throw e;
        // Network failure or a non-API response → local vault, site keeps working offline.
        session =
          mode === "login" ? await localLogin(creds) : await localSignup({ name, email, password });
        setOffline(true);
      }

      const wait = Math.max(0, 1100 - (Date.now() - started));
      setTimeout(() => onAuthed(session), wait);
    } catch (e) {
      reject(e instanceof Error ? e.message : "Something went wrong — try again.");
    }
  };

  const switchMode = (m: Mode) => {
    setMode(m);
    setError(null);
    setStatus("idle");
  };

  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-ink">
      {/* ghost typographic backdrop */}
      <span
        aria-hidden
        className="text-stroke pointer-events-none absolute -bottom-10 -right-6 select-none font-display font-extrabold uppercase leading-none opacity-[0.06]"
        style={{ fontSize: "clamp(10rem, 30vw, 30rem)" }}
      >
        {mode === "login" ? "Enter" : "Join"}
      </span>

      {/* header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5 md:px-10">
        <span className="font-display text-lg font-extrabold tracking-tight text-ivory">
          NOVA<span className="text-acid">®</span>
        </span>
        <span className="flex items-center gap-2 text-[11px] uppercase tracking-[0.35em] text-smoke">
          {offline ? (
            <>
              <ShieldCheck size={13} className="text-acid" />
              Local vault — offline mode
            </>
          ) : (
            <>
              <Lock size={13} className="text-acid" />
              Members only
            </>
          )}
        </span>
      </header>

      {/* body */}
      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 py-16">
        <motion.div animate={controls} initial={{ opacity: 0, y: 50 }}>
          <p className="mb-4 text-[11px] uppercase tracking-[0.35em] text-acid">
            ( Access ) — the weird stuff lives inside
          </p>

          <AnimatePresence mode="wait">
            <motion.h1
              key={mode}
              className="font-display font-extrabold uppercase leading-[0.95] text-ivory"
              style={{ fontSize: "clamp(2.6rem, 8vw, 6rem)" }}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5, ease }}
            >
              {mode === "login" ? (
                <>
                  Welcome <span className="text-acid">back.</span>
                </>
              ) : (
                <>
                  Join <span className="text-acid">NOVA.</span>
                </>
              )}
            </motion.h1>
          </AnimatePresence>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-smoke">
            {mode === "login"
              ? "Sign in to explore the works, drop a project brief and slip past the velvet rope."
              : "Sixty seconds, three fields. Create your account and step inside the studio."}
          </p>

          {/* fields */}
          <div className="mt-12 flex flex-col gap-8">
            <AnimatePresence initial={false}>
              {mode === "signup" && (
                <motion.div
                  key="name-field"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.45, ease }}
                  className="overflow-hidden"
                >
                  <label
                    htmlFor="auth-name"
                    className="mb-1 block text-[10px] uppercase tracking-[0.3em] text-smoke"
                  >
                    ( 01 ) — Your name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setError(null);
                    }}
                    onKeyDown={(e) => e.key === "Enter" && submit()}
                    placeholder="Ada Lovelace"
                    className="w-full rounded-none border-b-2 border-ivory/15 bg-transparent py-3 font-display text-2xl font-bold text-ivory caret-acid outline-none transition-colors duration-300 placeholder:text-ivory/20 focus:border-acid md:text-3xl"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1 block text-[10px] uppercase tracking-[0.3em] text-smoke"
              >
                ( {mode === "signup" ? "02" : "01"} ) — Email
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(null);
                }}
                onKeyDown={(e) => e.key === "Enter" && submit()}
                placeholder="you@studio.com"
                className="w-full rounded-none border-b-2 border-ivory/15 bg-transparent py-3 font-display text-2xl font-bold text-ivory caret-acid outline-none transition-colors duration-300 placeholder:text-ivory/20 focus:border-acid md:text-3xl"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="mb-1 block text-[10px] uppercase tracking-[0.3em] text-smoke"
              >
                ( {mode === "signup" ? "03" : "02"} ) — Password
              </label>
              <input
                id="auth-password"
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                onKeyDown={(e) => e.key === "Enter" && submit()}
                placeholder="••••••••"
                className="w-full rounded-none border-b-2 border-ivory/15 bg-transparent py-3 font-display text-2xl font-bold text-ivory caret-acid outline-none transition-colors duration-300 placeholder:text-ivory/20 focus:border-acid md:text-3xl"
              />
            </div>

            <div className="min-h-6">
              <AnimatePresence>
                {error && (
                  <motion.p
                    className="text-[11px] uppercase tracking-[0.25em] text-[#ff6b5e]"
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

          {/* controls */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-6">
            <button
              onClick={() => switchMode(mode === "login" ? "signup" : "login")}
              className="link-sweep text-[11px] uppercase tracking-[0.3em] text-smoke transition-colors hover:text-ivory"
              data-cursor="link"
            >
              {mode === "login"
                ? "New here? Create an account"
                : "Already a member? Sign in"}
            </button>

            <Magnetic strength={0.3}>
              <button
                onClick={submit}
                disabled={status === "sending"}
                className="flex items-center gap-3 rounded-full bg-acid px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-ink transition-transform duration-300 hover:scale-[1.04] disabled:opacity-70"
                data-cursor="link"
              >
                {status === "sending" ? (
                  <>
                    {mode === "login" ? "Verifying" : "Creating"}
                    <Loader2 size={16} className="animate-spin" />
                  </>
                ) : (
                  <>
                    {mode === "login" ? "Enter NOVA" : "Create & enter"}
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </Magnetic>
          </div>
        </motion.div>
      </div>

      {/* footer hint */}
      <p className="relative z-10 px-6 pb-8 text-center text-[10px] uppercase tracking-[0.35em] text-smoke/60 md:px-10">
        Protected area — accounts, sessions & briefs live in the NOVA database
      </p>
    </div>
  );
}
