import { Asterisk } from "lucide-react";

export default function Marquee({
  items,
  reverse = false,
  duration = 28,
  className = "",
}: {
  items: string[];
  reverse?: boolean;
  duration?: number;
  className?: string;
}) {
  const row = [...items, ...items, ...items, ...items];

  return (
    <div
      className={`relative overflow-hidden border-y border-ivory/10 py-4 md:py-5 ${className}`}
    >
      <div
        className={`flex w-max items-center gap-8 pr-8 ${reverse ? "animate-marquee-reverse" : "animate-marquee"}`}
        style={{ "--marquee-duration": `${duration}s` } as React.CSSProperties}
      >
        {[0, 1].map((half) => (
          <div key={half} className="flex w-max items-center gap-8">
            {row.map((item, i) => (
              <span key={`${half}-${i}`} className="flex items-center gap-8">
                <span
                  className="whitespace-nowrap font-display font-bold uppercase tracking-[0.08em] text-ivory/90"
                  style={{ fontSize: "clamp(1.1rem, 2.4vw, 2rem)" }}
                >
                  {item}
                </span>
                <Asterisk className="shrink-0 text-acid" size={22} />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
