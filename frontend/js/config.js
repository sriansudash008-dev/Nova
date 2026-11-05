/*
 * ─────────────────────────────────────────────────────────────
 *  NOVA — API endpoint config
 *
 *  Same host (Render / VPS / Docker serving everything) → leave "".
 *
 *  SPLIT hosting (frontend on Netlify, backend on Render) →
 *  paste your Render URL below and redeploy Netlify, e.g.:
 *
 *    window.NOVA_API_URL = "https://nova-abc123.onrender.com/api";
 * ─────────────────────────────────────────────────────────────
 */
window.NOVA_API_URL = window.NOVA_API_URL || "";
