import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  initSmoothScroll,
  destroySmoothScroll,
  stopScroll,
  startScroll,
  scrollToTopImmediate,
} from "./lib/smooth";
import {
  clearSession,
  loadSession,
  saveSession,
  type NovaSession,
} from "./lib/api";
import type { Project } from "./data/projects";
import Preloader from "./components/Preloader";
import Cursor from "./components/Cursor";
import Auth from "./components/Auth";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Marquee from "./components/Marquee";
import Manifesto from "./components/Manifesto";
import Works from "./components/Works";
import Services from "./components/Services";
import Footer from "./components/Footer";
import Register from "./components/Register";
import ProjectModal from "./components/ProjectModal";

type View = "auth" | "home" | "register";

export default function App() {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<NovaSession | null>(() => loadSession());
  const [view, setView] = useState<View>(() => (loadSession() ? "home" : "auth"));
  const [seedServices, setSeedServices] = useState<string[]>([]);
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  useEffect(() => {
    initSmoothScroll();
    return () => destroySmoothScroll();
  }, []);

  // lock scroll while preloading or while a modal is open
  useEffect(() => {
    const locked = loading || activeProject !== null;
    if (locked) {
      stopScroll();
      document.body.style.overflow = "hidden";
    } else {
      startScroll();
      document.body.style.overflow = "";
    }
  }, [loading, activeProject]);

  // reset scroll whenever the view changes
  useEffect(() => {
    scrollToTopImmediate();
  }, [view]);

  const handleDone = useCallback(() => setLoading(false), []);

  const handleAuthed = useCallback((s: NovaSession) => {
    saveSession(s);
    setSession(s);
    setView("home");
  }, []);

  const handleLogout = useCallback(() => {
    clearSession();
    setSession(null);
    setActiveProject(null);
    setView("auth");
  }, []);

  const openRegister = useCallback((services: string[] = []) => {
    setSeedServices(services);
    setActiveProject(null);
    setView("register");
  }, []);

  const goHome = useCallback(() => setView("home"), []);

  return (
    <div className="grain relative bg-ink text-ivory">
      <Cursor />

      <AnimatePresence>
        {loading && <Preloader onDone={handleDone} />}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {view === "auth" && (
          <motion.div
            key="auth"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          >
            <Auth onAuthed={handleAuthed} />
          </motion.div>
        )}

        {view === "home" && (
          <motion.div
            key="home"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          >
            <Navbar
              ready={!loading}
              onMakeYours={() => openRegister()}
              user={session?.user ?? null}
              onLogout={handleLogout}
            />

            <main>
              <Hero ready={!loading} />

              <Marquee
                items={[
                  "Design",
                  "Motion",
                  "Code",
                  "Art Direction",
                  "WebGL",
                  "Brand Worlds",
                ]}
                duration={30}
              />

              <Manifesto />

              <Works
                onOpen={setActiveProject}
                onMakeYours={() => openRegister()}
              />

              <Marquee
                items={[
                  "No templates",
                  "No safe choices",
                  "No gravity",
                  "Only signal",
                ]}
                reverse
                duration={24}
              />

              <Services onMakeYours={(s) => openRegister([s])} />
            </main>

            <Footer onMakeYours={() => openRegister()} />
          </motion.div>
        )}

        {view === "register" && (
          <motion.div
            key="register"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          >
            <Register
              onBack={goHome}
              initialServices={seedServices}
              token={session?.token ?? null}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeProject && (
          <ProjectModal
            key={activeProject.id}
            project={activeProject}
            onClose={() => setActiveProject(null)}
            onMakeYours={() => openRegister()}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
