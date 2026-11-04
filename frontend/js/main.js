/* NOVA — bootstrap: preloader → view router (auth gate → site) → wiring */
window.NOVA = window.NOVA || {};

(function () {
  const $ = (s, c) => (c || document).querySelector(s);
  const FX = NOVA.FX;
  const Api = NOVA.Api;

  let session = Api.loadSession();

  /* ------------------------------- router -------------------------------- */

  function show(viewId) {
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    $("#view-" + viewId).classList.add("active");
    FX.scrollTopImmediate();
  }

  function handleAuthed(s) {
    Api.saveSession(s);
    session = s;
    syncUserUI();
    show("home");
  }

  function handleLogout() {
    Api.clearSession();
    session = null;
    syncUserUI();
    show("auth");
  }

  function syncUserUI() {
    const block = $("#menu-user");
    if (session && session.user) {
      block.hidden = false;
      $("#menu-user-email").textContent = session.user.email;
    } else {
      block.hidden = true;
    }
  }

  /* global brief opener — callable from any button */
  NOVA.openRegister = function (services) {
    NOVA.Register.seed(services || []);
    show("register");
  };

  /* ------------------------------ preloader ------------------------------ */

  function runPreloader() {
    const el = $("#preloader");
    const count = $("#pre-count");
    const bar = $("#pre-bar");
    const start = performance.now();
    const duration = 2100;

    (function tick(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = p < 0.6 ? p * 1.2 : 0.72 + (p - 0.6) * 0.7;
      const value = Math.round(Math.min(1, eased) * 100);
      count.innerHTML = `${value}<span class="accent">%</span>`;
      bar.style.width = value + "%";
      if (p < 1) requestAnimationFrame(tick);
      else {
        count.innerHTML = `100<span class="accent">%</span>`;
        bar.style.width = "100%";
        setTimeout(() => {
          el.classList.add("done");
          document.body.classList.add("ready");
          FX.unlock();
          setTimeout(() => el.remove(), 950);
        }, 350);
      }
    })(start);
  }

  /* -------------------------------- boot --------------------------------- */

  document.addEventListener("DOMContentLoaded", () => {
    /* scroll + cursor + ambience */
    FX.initSmooth();
    FX.lock(); /* locked during preload */
    FX.initCursor();
    FX.initClock();

    /* render dynamic content */
    FX.renderManifesto();
    FX.renderMarquees();
    FX.renderWorks((project) => FX.openModal(project));
    FX.renderServices();

    /* interactions */
    FX.initMenu();
    FX.initNavStatic();
    FX.initMagnetic(document);
    FX.observeReveals(document);
    FX.initCounters();
    FX.initScrollEngine();

    /* gated views */
    NOVA.Auth.init(handleAuthed);
    NOVA.Register.init(() => show("home"));
    $("#menu-logout").addEventListener("click", handleLogout);

    syncUserUI();
    show(session ? "home" : "auth");
    runPreloader();
  });
})();
