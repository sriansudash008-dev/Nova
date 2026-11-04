export type Project = {
  id: string;
  title: string;
  client: string;
  category: string;
  year: string;
  img: string;
  span: string;
  ratio: string;
  offset?: string;
  desc: string;
  tags: string[];
};

export const PROJECTS: Project[] = [
  {
    id: "01",
    title: "Chrome Couture",
    client: "Maison Irreale",
    category: "Fashion E-Commerce",
    year: "2025",
    img: "/images/work-1.jpg",
    span: "md:col-span-7",
    ratio: "aspect-[4/3]",
    desc: "A flagship digital flagship for a house that treats garments like sculptures. Liquid-metal art direction, cinematic product choreography and a checkout flow so smooth it feels woven.",
    tags: ["E-Commerce", "Art Direction", "WebGL"],
  },
  {
    id: "02",
    title: "Inflated Identity",
    client: "Soft Machines",
    category: "Brand System",
    year: "2025",
    img: "/images/work-2.jpg",
    span: "md:col-span-5",
    ratio: "aspect-[3/4]",
    offset: "md:mt-40",
    desc: "A full brand world built on soft physics — inflated letterforms, glossy motion rules and a design system that bounces back when you push it. Identity, toolkit and launch site in one breath.",
    tags: ["Identity", "3D", "Design System"],
  },
  {
    id: "03",
    title: "Lightstreams",
    client: "Prism Records",
    category: "Motion Identity",
    year: "2024",
    img: "/images/work-4.jpg",
    span: "md:col-span-5",
    ratio: "aspect-[3/4]",
    offset: "md:-mt-24",
    desc: "Long-exposure light painting translated into a living motion language. Every release, cover and social cut draws itself in real time — the label quite literally moves at the speed of light.",
    tags: ["Motion", "Identity", "Tooling"],
  },
  {
    id: "04",
    title: "Spectra Hall",
    client: "Neue Galerie",
    category: "Immersive Installation",
    year: "2024",
    img: "/images/work-3.jpg",
    span: "md:col-span-7",
    ratio: "aspect-[4/3]",
    offset: "md:mt-16",
    desc: "A 34-metre curved canvas reacting to the crowd in front of it. Real-time generative waves, spatial audio and a companion web twin so the installation never truly closes.",
    tags: ["Installation", "Generative", "Real-time"],
  },
];
