/* NOVA — interaction & rendering engine (vanilla JS) */
window.NOVA = window.NOVA || {};

NOVA.FX = (function () {
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* --------------------------- smooth scrolling --------------------------- */
  let lenis = null;

  function initSmooth() {
    if (window.Lenis) {
      lenis = new Lenis({ duration: 1.3, smoothWheel: true });
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  function scrollTo(target) {
    const el = typeof target === "string" ? $(target) : null;
    if (lenis) {
      lenis.scrollTo(target === 0 ? 0 : target, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
    } else if (target === 0) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }

  function scrollTopImmediate() {
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  }
  const lock = () => { lenis && lenis.stop(); document.body.classList.add("locked"); };
  const unlock = () => { lenis && lenis.start(); document.body.classList.remove("locked"); };

  /* ------------------------------ custom cursor --------------------------- */
  function initCursor() {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    document.body.classList.add("has-cursor");

    const ring = $("#cursor-ring");
    const dot = $("#cursor-dot");
    let mx = -100, my = -100, rx = -100, ry = -100, dx = -100, dy = -100;

    window.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      const t = e.target;
      ring.classList.remove("is-view", "is-link");
      if (t.closest && t.closest("[data-cursor='view']")) ring.classList.add("is-view");
      else if (t.closest && t.closest("a, button, input, textarea, [data-cursor='link']")) ring.classList.add("is-link");
    }, { passive: true });

    (function loop() {
      rx = lerp(rx, mx, 0.18); ry = lerp(ry, my, 0.18);
      dx = lerp(dx, mx, 0.55); dy = lerp(dy, my, 0.55);
      ring.style.transform = `translate3d(${rx - ring.offsetWidth / 2}px, ${ry - ring.offsetHeight / 2}px, 0)`;
      dot.style.transform = `translate3d(${dx - 3}px, ${dy - 3}px, 0)`;
      requestAnimationFrame(loop);
    })();
  }

  /* -------------------------------- magnetic ------------------------------ */
  function initMagnetic(root) {
    $$(".magnetic", root).forEach((el) => {
      if (el.dataset.magnetized) return;
      el.dataset.magnetized = "1";
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * 0.35;
        const y = (e.clientY - (r.top + r.height / 2)) * 0.35;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener("mouseleave", () => { el.style.transform = "translate(0,0)"; });
    });
  }

  /* --------------------------- reveal on scroll --------------------------- */
  function observeReveals(root) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("in")),
      { threshold: 0.12 }
    );
    $$(".reveal", root).forEach((el) => io.observe(el));
  }

  /* ------------------------------- counters ------------------------------- */
  function initCounters() {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          io.unobserve(el);
          const target = Number(el.dataset.target || 0);
          const suffix = el.dataset.suffix || "";
          const valueEl = $(".counter-value", el);
          const start = performance.now();
          const dur = 1800;
          (function tick(now) {
            const p = clamp01((now - start) / dur);
            const eased = 1 - Math.pow(1 - p, 4);
            valueEl.innerHTML = `${Math.round(eased * target)}<em>${suffix}</em>`;
            if (p < 1) requestAnimationFrame(tick);
          })(start);
        });
      },
      { threshold: 0.4 }
    );
    $$(".counter").forEach((el) => io.observe(el));
  }

  /* --------------------------------- clock -------------------------------- */
  function initClock() {
    const el = $("#clock");
    if (!el) return;
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Europe/Berlin",
    });
    const update = () => (el.textContent = fmt.format(new Date()));
    update();
    setInterval(update, 1000);
  }

  /* --------------------------- scroll-driven effects ---------------------- */
  let manifestoWords = [];

  function initScrollEngine() {
    const hero = $("#hero");
    const heroBg = $("#hero-bg");
    const heroImg = $("#hero-img");
    const wordmark = $("#wordmark");
    const heroFades = $$(".hero-fade");
    const worksTitle = $("#works-title");
    const workImgs = $$(".work-media img");
    const manifesto = $("#manifesto-text");

    function frame() {
      const y = window.scrollY;
      const vh = window.innerHeight;

      /* hero parallax — active while hero is on screen */
      if (hero && y < vh * 1.2) {
        const p = clamp01(y / (hero.offsetHeight || 1));
        heroBg.style.transform = `scale(${1.05 + p * 0.2})`;
        heroImg.style.transform = `translateY(${p * 22}%)`;
        wordmark.style.backgroundPosition = `50% ${35 + p * 55}%`;
        const fade = 1 - clamp01(p / 0.75);
        heroFades.forEach((el) => { el.style.opacity = fade; });
      }

      /* works title drift */
      if (worksTitle) {
        const r = worksTitle.getBoundingClientRect();
        const p = clamp01((vh - r.top) / (vh + r.height || 1));
        worksTitle.style.transform = `translateX(${6 - p * 12}%)`;
      }

      /* work image parallax */
      workImgs.forEach((img) => {
        const r = img.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const p = clamp01((vh - r.top) / (vh + r.height));
        img.style.transform = `translateY(${-8 + p * 16}%)`;
      });

      /* manifesto word-by-word illumination */
      if (manifesto && manifestoWords.length) {
        const r = manifesto.getBoundingClientRect();
        const p = clamp01((vh * 0.85 - r.top) / (vh * 0.4));
        const n = manifestoWords.length;
        manifestoWords.forEach((w, i) => {
          const local = clamp01((p * (n + 4) - i) / 4);
          w.style.opacity = 0.14 + local * 0.86;
          w.style.transform = `translateY(${(1 - local) * 8}px)`;
        });
      }

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ----------------------------- content renderers ------------------------ */
  function renderManifesto() {
    const el = $("#manifesto-text");
    manifestoWords = NOVA.Data.manifesto.split(" ").map((word) => {
      const s = document.createElement("span");
      s.className = "mword";
      s.innerHTML = word + "&nbsp;";
      el.appendChild(s);
      return s;
    });
  }

  function renderMarquees() {
    const fill = (track, items, dur) => {
      if (!track) return;
      track.style.setProperty("--dur", dur + "s");
      const row = [...items, ...items, ...items, ...items]
        .map(
          (t) =>
            `<span class="marquee-item"><span class="marquee-word">${t}</span><span class="marquee-star">${NOVA.icon("asterisk", 22)}</span></span>`
        )
        .join("");
      track.innerHTML = `<div class="marquee-half">${row}</div><div class="marquee-half">${row}</div>`;
    };
    fill($("#marquee-1"), NOVA.Data.marquee1, 30);
    fill($("#marquee-2"), NOVA.Data.marquee2, 24);
  }

  function renderWorks(onOpen) {
    const grid = $("#works-grid");
    NOVA.Data.projects.forEach((p, i) => {
      const article = document.createElement("article");
      article.className = `work reveal ${p.span} ${p.offset}`;
      article.style.setProperty("--d", `${(i % 2) * 0.12}s`);
      article.innerHTML = `
        <div class="work-media ${p.ratio}" data-cursor="view" role="button" tabindex="0" aria-label="Open ${p.title}">
          <img src="${p.img}" alt="${p.title}" />
          <div class="veil"></div>
          <span class="work-year">${p.year}</span>
        </div>
        <div class="work-meta" data-cursor="link">
          <div>
            <h3 class="work-title">${p.title}</h3>
            <p class="work-sub">${p.client} — ${p.category}</p>
          </div>
          <div class="work-side"><span>${p.id}</span>${NOVA.icon("arrowUpRight", 20)}</div>
        </div>`;
      const open = () => onOpen(p);
      $(".work-media", article).addEventListener("click", open);
      $(".work-media", article).addEventListener("keydown", (e) => e.key === "Enter" && open());
      $(".work-meta", article).addEventListener("click", open);
      grid.appendChild(article);
    });

    /* the claimable 5th slot */
    const slot = document.createElement("button");
    slot.className = "slot-card reveal span-12";
    slot.setAttribute("data-cursor", "link");
    slot.setAttribute("aria-label", "Start your own project");
    slot.innerHTML = `
      <span class="slot-inner">
        ${NOVA.icon("plus", 38)}
        <span class="slot-title">This slot is empty</span>
        <span class="slot-sub">Make yours — claim project № 05</span>
      </span>`;
    slot.addEventListener("click", () => NOVA.openRegister());
    grid.appendChild(slot);
  }

  function renderServices() {
    const list = $("#services-list");
    NOVA.Data.services.forEach((s, i) => {
      const row = document.createElement("button");
      row.className = "service-row reveal";
      row.style.setProperty("--d", `${i * 0.08}s`);
      row.setAttribute("data-cursor", "link");
      row.setAttribute("aria-label", `Start a ${s.title} project`);
      row.innerHTML = `
        <div class="service-grid">
          <span class="service-id">/${s.id}</span>
          <h3 class="service-title">${s.title}</h3>
          <p class="service-desc">${s.desc}</p>
          <div class="service-tags">
            ${s.tags.map((t) => `<span class="service-tag">${t}</span>`).join("")}
            <span class="service-arrow">${NOVA.icon("arrowRight", 22)}</span>
          </div>
        </div>`;
      row.addEventListener("click", () => NOVA.openRegister([s.title]));
      list.appendChild(row);
    });
  }

  /* --------------------------------- menu --------------------------------- */
  function initMenu() {
    const btn = $("#menu-btn");
    const label = $("#menu-btn-label");
    const closeAnd = (fn) => () => {
      document.body.classList.remove("menu-open");
      label.textContent = "Menu";
      setTimeout(fn, 450);
    };

    btn.addEventListener("click", () => {
      const open = document.body.classList.toggle("menu-open");
      label.textContent = open ? "Close" : "Menu";
    });

    $$(".menu-link[data-target]").forEach((l) =>
      l.addEventListener("click", closeAnd(() => scrollTo(l.dataset.target)))
    );
    $("#menu-make").addEventListener("click", closeAnd(() => NOVA.openRegister()));
  }

  /* --------------------------------- modal -------------------------------- */
  function openModal(project) {
    const root = $("#modal-root");
    root.innerHTML = `
      <button class="modal-backdrop" aria-label="Close project"></button>
      <div class="modal-panel" role="dialog" aria-modal="true" aria-label="${project.title}">
        <div class="modal-media"><img src="${project.img}" alt="${project.title}" /></div>
        <div class="modal-content">
          <div class="modal-top">
            <span class="modal-index">( ${project.id} — 04 )</span>
            <button class="modal-close" aria-label="Close">${NOVA.icon("x", 16)}</button>
          </div>
          <h3 class="modal-title">${project.title}</h3>
          <div class="modal-meta">
            <div><span class="k">Client</span><span class="v">${project.client}</span></div>
            <div><span class="k">Year</span><span class="v">${project.year}</span></div>
            <div><span class="k">Field</span><span class="v">${project.category}</span></div>
          </div>
          <p class="modal-desc">${project.desc}</p>
          <div class="modal-tags">${project.tags.map((t) => `<span class="service-tag">${t}</span>`).join("")}</div>
          <div class="modal-foot">
            <button class="btn-acid magnetic" id="modal-make">Make yours ${NOVA.icon("arrowUpRight", 16)}</button>
            <span class="modal-esc">Esc to close</span>
          </div>
        </div>
      </div>`;
    root.hidden = false;
    requestAnimationFrame(() => {
      root.classList.add("open");
      initMagnetic(root);
    });
    lock();

    $(".modal-backdrop", root).addEventListener("click", closeModal);
    $(".modal-close", root).addEventListener("click", closeModal);
    $("#modal-make", root).addEventListener("click", () => {
      closeModal();
      NOVA.openRegister();
    });
  }

  function closeModal() {
    const root = $("#modal-root");
    root.classList.remove("open");
    unlock();
    setTimeout(() => { root.hidden = true; root.innerHTML = ""; }, 500);
  }

  /* --------------------------------- clock etc ---------------------------- */
  function initNavStatic() {
    $("#nav-logo").addEventListener("click", () => scrollTo(0));
    $("#nav-commissions").addEventListener("click", () => NOVA.openRegister());
    $("#nav-make").addEventListener("click", () => NOVA.openRegister());
    $("#hero-scroll").addEventListener("click", () => scrollTo("#studio"));
    $("#footer-cta").addEventListener("click", () => NOVA.openRegister());
    $("#footer-orb").addEventListener("click", () => NOVA.openRegister());
    $("#footer-make").addEventListener("click", () => NOVA.openRegister());
    $("#back-top").addEventListener("click", () => scrollTo(0));
    $$("[data-scroll]").forEach((b) => b.addEventListener("click", () => scrollTo(b.dataset.scroll)));
  }

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const modal = $("#modal-root");
    if (modal && !modal.hidden) closeModal();
  });

  return {
    initSmooth, scrollTo, scrollTopImmediate, lock, unlock,
    initCursor, initMagnetic, observeReveals, initCounters, initClock,
    initScrollEngine, renderManifesto, renderMarquees, renderWorks, renderServices,
    initMenu, initNavStatic, openModal, closeModal,
  };
})();
