/* NOVA — content data + inline SVG icon kit (lucide paths) */
window.NOVA = window.NOVA || {};

NOVA.Data = {
  projects: [
    {
      id: "01",
      title: "Chrome Couture",
      client: "Maison Irreale",
      category: "Fashion E-Commerce",
      year: "2025",
      img: "images/work-1.jpg",
      span: "span-7",
      ratio: "ratio-43",
      offset: "",
      desc: "A flagship digital flagship for a house that treats garments like sculptures. Liquid-metal art direction, cinematic product choreography and a checkout flow so smooth it feels woven.",
      tags: ["E-Commerce", "Art Direction", "WebGL"],
    },
    {
      id: "02",
      title: "Inflated Identity",
      client: "Soft Machines",
      category: "Brand System",
      year: "2025",
      img: "images/work-2.jpg",
      span: "span-5",
      ratio: "ratio-34",
      offset: "off-a",
      desc: "A full brand world built on soft physics — inflated letterforms, glossy motion rules and a design system that bounces back when you push it. Identity, toolkit and launch site in one breath.",
      tags: ["Identity", "3D", "Design System"],
    },
    {
      id: "03",
      title: "Lightstreams",
      client: "Prism Records",
      category: "Motion Identity",
      year: "2024",
      img: "images/work-4.jpg",
      span: "span-5",
      ratio: "ratio-34",
      offset: "off-b",
      desc: "Long-exposure light painting translated into a living motion language. Every release, cover and social cut draws itself in real time — the label quite literally moves at the speed of light.",
      tags: ["Motion", "Identity", "Tooling"],
    },
    {
      id: "04",
      title: "Spectra Hall",
      client: "Neue Galerie",
      category: "Immersive Installation",
      year: "2024",
      img: "images/work-3.jpg",
      span: "span-7",
      ratio: "ratio-43",
      offset: "off-c",
      desc: "A 34-metre curved canvas reacting to the crowd in front of it. Real-time generative waves, spatial audio and a companion web twin so the installation never truly closes.",
      tags: ["Installation", "Generative", "Real-time"],
    },
  ],

  services: [
    { id: "01", title: "Art Direction", desc: "Visual worlds, campaign imagery and creative concepts with a distinct point of view.", tags: ["Concept", "Imagery", "Worlds"] },
    { id: "02", title: "Digital Design", desc: "Award-calibre websites, interfaces and design systems engineered to feel effortless.", tags: ["Web", "Product", "Systems"] },
    { id: "03", title: "Motion & 3D", desc: "CGI, animation and interactive scenes that give brands a pulse across every screen.", tags: ["CGI", "WebGL", "Film"] },
    { id: "04", title: "Development", desc: "Creative code and headless builds — fast, accessible and impossible to template.", tags: ["Front-end", "Shaders", "CMS"] },
  ],

  marquee1: ["Design", "Motion", "Code", "Art Direction", "WebGL", "Brand Worlds"],
  marquee2: ["No templates", "No safe choices", "No gravity", "Only signal"],

  manifesto:
    "NOVA is a small team of designers, engineers and dreamers. We blur the line between art and code — building brands, websites and film that refuse to be ignored. No templates. No safe choices. Only work that moves people.",
};

/* lucide-style inline icons */
(function () {
  const P = {
    arrowUpRight: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    arrowLeft: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    send: '<path d="M14.5 21.7a.5.5 0 0 0 .94-.02l6.5-19a.5.5 0 0 0-.63-.63l-19 6.5a.5.5 0 0 0-.03.94l7.93 3.18a2 2 0 0 1 1.11 1.11z"/><path d="m21.85 2.15-10.94 10.94"/>',
    loader: '<path d="M21 12a9 9 0 1 1-6.22-8.56"/>',
    asterisk: '<path d="M12 6v12"/><path d="M17.196 9 6.804 15"/><path d="m6.804 9 10.392 6"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  };

  NOVA.icon = function (name, size = 20, cls = "") {
    const open = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">`;
    return open + (P[name] || "") + "</svg>";
  };
})();
