/* NOVA — auth gate (login / signup), API-first with local vault fallback */
window.NOVA = window.NOVA || {};

NOVA.Auth = (function () {
  const $ = (s, c) => (c || document).querySelector(s);
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  let mode = "login";
  let sending = false;
  let onAuthed = () => {};

  const els = () => ({
    ghost: $("#auth-ghost"),
    title: $("#auth-title"),
    sub: $("#auth-sub"),
    name: $("#auth-name"),
    email: $("#auth-email"),
    password: $("#auth-password"),
    fieldName: $("#field-name"),
    labelEmail: $("#label-email"),
    labelPassword: $("#label-password"),
    error: $("#auth-error"),
    toggle: $("#auth-toggle"),
    submit: $("#auth-submit"),
    submitLabel: $("#auth-submit-label"),
    submitIcon: $("#auth-submit-icon"),
    statusText: $("#auth-status-text"),
    card: $("#auth-card"),
  });

  function shake() {
    const card = els().card;
    card.classList.remove("shake");
    void card.offsetWidth; /* restart animation */
    card.classList.add("shake");
  }

  function reject(msg) {
    els().error.textContent = msg;
    sending = false;
    setSubmitIdle();
    shake();
  }

  function setSubmitIdle() {
    const e = els();
    e.submit.disabled = false;
    e.submitLabel.textContent = mode === "login" ? "Enter NOVA" : "Create & enter";
    e.submitIcon.innerHTML = NOVA.icon("arrowRight", 16);
  }

  function setSubmitBusy() {
    const e = els();
    e.submit.disabled = true;
    e.submitLabel.textContent = mode === "login" ? "Verifying" : "Creating";
    e.submitIcon.innerHTML = NOVA.icon("loader", 16, "spin");
  }

  function setMode(next) {
    mode = next;
    const e = els();
    e.error.textContent = "";
    e.ghost.textContent = mode === "login" ? "Enter" : "Join";
    e.title.innerHTML = mode === "login"
      ? 'Welcome <span class="accent">back.</span>'
      : 'Join <span class="accent">NOVA.</span>';
    e.sub.textContent = mode === "login"
      ? "Sign in to explore the works, drop a project brief and slip past the velvet rope."
      : "Sixty seconds, three fields. Create your account and step inside the studio.";
    e.fieldName.classList.toggle("collapsed", mode === "login");
    e.password.autocomplete = mode === "login" ? "current-password" : "new-password";
    e.labelEmail.textContent = mode === "signup" ? "( 02 )" : "( 01 )";
    e.labelPassword.textContent = mode === "signup" ? "( 03 )" : "( 02 )";
    e.toggle.textContent = mode === "login" ? "New here? Create an account" : "Already a member? Sign in";
    setSubmitIdle();
  }

  function validate() {
    const e = els();
    if (mode === "signup" && e.name.value.trim().length < 2)
      return "Tell us your name — two characters minimum.";
    if (!EMAIL_RE.test(e.email.value.trim())) return "That email doesn't look quite right.";
    if (e.password.value.length < 6) return "Password must be at least 6 characters.";
    return null;
  }

  async function submit() {
    if (sending) return;
    const err = validate();
    if (err) return reject(err);

    const e = els();
    sending = true;
    e.error.textContent = "";
    setSubmitBusy();
    const started = Date.now();
    const payload = { name: e.name.value, email: e.email.value, password: e.password.value };

    try {
      let session;
      try {
        session = await (mode === "login"
          ? NOVA.Api.login({ email: payload.email, password: payload.password })
          : NOVA.Api.signup(payload));
      } catch (apiErr) {
        /* Real API errors (401/409/400…) — surface them to the user. */
        if (apiErr.isApiError && apiErr.status !== 0) throw apiErr;
        /* Network failure or a non-API response → local vault, site keeps working. */
        session = await (mode === "login"
          ? NOVA.Api.localLogin({ email: payload.email, password: payload.password })
          : NOVA.Api.localSignup(payload));
        e.statusText.textContent = "Local vault — offline mode";
      }

      const wait = Math.max(0, 1100 - (Date.now() - started));
      setTimeout(() => onAuthed(session), wait);
    } catch (e2) {
      sending = false;
      reject(e2 && e2.message ? e2.message : "Something went wrong — try again.");
    }
  }

  function init(cb) {
    onAuthed = cb;
    const e = els();
    e.toggle.addEventListener("click", () => setMode(mode === "login" ? "signup" : "login"));
    e.submit.addEventListener("click", submit);
    [e.name, e.email, e.password].forEach((input) => {
      input.addEventListener("keydown", (ev) => ev.key === "Enter" && submit());
      input.addEventListener("input", () => (e.error.textContent = ""));
    });
    setSubmitIdle();
    setMode("login");
  }

  return { init };
})();
