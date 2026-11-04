/* NOVA — multi-step project brief (name → description → email + areas) */
window.NOVA = window.NOVA || {};

NOVA.Register = (function () {
  const $ = (s, c) => (c || document).querySelector(s);
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const SERVICES = ["Art Direction", "Digital Design", "Motion & 3D", "Development"];

  const STEPS = [
    {
      key: "name", index: "01", label: "Project name",
      question: "Name your universe.",
      hint: "Working titles are more than welcome.",
      placeholder: "e.g. Chrome Couture",
      validate: (v) => v.trim().length >= 2 || "Give it at least two characters.",
    },
    {
      key: "description", index: "02", label: "Project description",
      question: "Describe the dream.",
      hint: "Goals, audience, references — anything living in your head. (Ctrl/⌘ + Enter to continue)",
      placeholder: "We're building something that…",
      textarea: true,
      validate: (v) => v.trim().length >= 10 || "Tell us a little more — 10 characters minimum.",
    },
    {
      key: "email", index: "03", label: "Your email",
      question: "Where do we reply?",
      hint: "Real humans answer within 48 hours.",
      placeholder: "you@studio.com",
      email: true,
      validate: (v) => EMAIL_RE.test(v.trim()) || "That email doesn't look quite right.",
    },
  ];

  let step = 0;
  let sending = false;
  let onBack = () => {};
  let brief = { name: "", description: "", email: "", services: [] };

  const els = () => ({
    root: $("#reg-step"),
    count: $("#reg-count"),
    bar: $("#reg-bar"),
    back: $("#reg-back"),
    esc: $("#reg-esc"),
    next: $("#reg-next"),
    nextLabel: $("#reg-next-label"),
    nextIcon: $("#reg-next-icon"),
    controls: $("#reg-controls"),
    done: $("#reg-done"),
    summary: $("#reg-summary"),
  });

  function shake() {
    const el = els().root;
    el.classList.remove("shake");
    void el.offsetWidth;
    el.classList.add("shake");
  }

  function setNextIdle() {
    const e = els();
    e.next.disabled = false;
    e.nextLabel.textContent = step === STEPS.length - 1 ? "Transmit brief" : "Next";
    e.nextIcon.innerHTML = NOVA.icon(step === STEPS.length - 1 ? "send" : "arrowRight", 16);
  }

  function render() {
    const s = STEPS[step];
    const e = els();

    e.count.textContent = `Project brief — 0${step + 1} / 03`;
    e.bar.style.width = `${(step / STEPS.length) * 100 + 8}%`;
    e.back.hidden = step === 0;
    e.esc.style.display = step === 0 ? "" : "none";
    setNextIdle();

    const chips = s.email
      ? `<p class="chips-label">Also exploring — optional</p>
         <div class="chips-row">${SERVICES.map(
           (svc) =>
             `<button class="chip${brief.services.includes(svc) ? " on" : ""}" data-chip="${svc}" aria-pressed="${brief.services.includes(svc)}">${svc}</button>`
         ).join("")}</div>`
      : "";

    e.root.innerHTML = `
      <div class="reg-anim">
        <p class="reg-label">( ${s.index} ) — ${s.label}</p>
        <h2 class="reg-question">${s.question}</h2>
        <div class="reg-field">
          ${
            s.textarea
              ? `<textarea id="reg-input" class="field-input textarea" rows="4" placeholder="${s.placeholder}">${brief[s.key]}</textarea>`
              : `<input id="reg-input" class="field-input big" type="${s.email ? "email" : "text"}" placeholder="${s.placeholder}" value="${brief[s.key].replace(/"/g, "&quot;")}" />`
          }
          <div class="reg-hint-row">
            <p class="reg-hint">${s.hint}</p>
            <p class="reg-error" id="reg-error"></p>
          </div>
        </div>
        ${chips}
      </div>`;

    const input = $("#reg-input", e.root);
    setTimeout(() => input && input.focus(), 350);

    input.addEventListener("input", () => {
      brief[s.key] = input.value;
      $("#reg-error", e.root).textContent = "";
    });
    input.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" && (s.textarea ? ev.metaKey || ev.ctrlKey : true)) next();
    });

    if (s.email) {
      root_chips(e.root);
    }
  }

  function root_chips(root) {
    root.querySelectorAll("[data-chip]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const svc = chip.dataset.chip;
        const i = brief.services.indexOf(svc);
        if (i >= 0) brief.services.splice(i, 1);
        else brief.services.push(svc);
        chip.classList.toggle("on");
        chip.setAttribute("aria-pressed", String(i < 0));
      });
    });
  }

  function next() {
    if (sending) return;
    const s = STEPS[step];
    const result = s.validate(brief[s.key]);
    const errEl = $("#reg-error", els().root);
    if (result !== true) {
      errEl.textContent = result;
      shake();
      return;
    }
    if (step < STEPS.length - 1) {
      step += 1;
      render();
    } else {
      submit();
    }
  }

  function submit() {
    sending = true;
    const e = els();
    e.next.disabled = true;
    e.nextLabel.textContent = "Transmitting";
    e.nextIcon.innerHTML = NOVA.icon("loader", 16, "spin");

    NOVA.Api.saveBriefLocal(brief); /* always keep an on-device copy */
    const token = (NOVA.Api.loadSession() || {}).token;
    const started = Date.now();

    NOVA.Api.submitBrief(brief, token)
      .catch(() => { /* backend unreachable — local copy already stored */ })
      .finally(() => {
        const remaining = Math.max(0, 1500 - (Date.now() - started));
        setTimeout(showDone, remaining);
      });
  }

  function showDone() {
    const e = els();
    sending = false;
    e.count.textContent = "Project brief — done";
    e.bar.style.width = "100%";
    e.root.hidden = true;
    e.controls.hidden = true;
    e.summary.innerHTML = [
      ["Project", brief.name || "Untitled"],
      ["Reply to", brief.email],
      ["Areas", brief.services.length ? brief.services.join(" · ") : "To be discovered"],
    ]
      .map(([k, v]) => `<div class="done-row"><span class="k">${k}</span><span class="v">${v}</span></div>`)
      .join("");
    e.done.hidden = false;
  }

  function reset() {
    const e = els();
    brief = { name: "", description: "", email: "", services: [] };
    step = 0;
    sending = false;
    e.done.hidden = true;
    e.root.hidden = false;
    e.controls.hidden = false;
    render();
  }

  function init(cb) {
    onBack = cb;
    const e = els();
    e.next.addEventListener("click", next);
    e.back.addEventListener("click", () => { step = Math.max(0, step - 1); render(); });
    $("#reg-close").addEventListener("click", onBack);
    $("#reg-logo").addEventListener("click", onBack);
    $("#reg-home").addEventListener("click", () => { onBack(); });
    $("#reg-again").addEventListener("click", reset);

    document.addEventListener("keydown", (ev) => {
      if (ev.key !== "Escape") return;
      if (!$("#view-register").classList.contains("active")) return;
      if (!$("#modal-root").hidden) return;
      if (!sending) onBack();
    });

    render();
  }

  function seed(services) {
    brief.services = Array.isArray(services) ? [...services] : [];
    if (els().done.hidden === false || step !== 0) reset();
    else render();
  }

  return { init, seed };
})();
