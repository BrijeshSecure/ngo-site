"use client";

import { useCallback, useEffect, useState } from "react";

interface Slide {
  image?: string;
  title?: string;
  subtitle?: string;
  url?: string;
}

export function Slider({
  slides,
  autoplay = true,
  interval = 5000,
  className = "",
}: {
  slides: Slide[];
  autoplay?: boolean;
  interval?: number;
  className?: string;
}) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = slides.length;

  const go = useCallback((d: number) => setI((p) => (p + d + n) % n), [n]);

  useEffect(() => {
    if (!autoplay || paused || n <= 1) return;
    const t = setInterval(() => setI((p) => (p + 1) % n), interval);
    return () => clearInterval(t);
  }, [autoplay, paused, n, interval]);

  if (!n) return null;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="flex transition-transform duration-700 ease-in-out"
        style={{ transform: `translateX(-${i * 100}%)` }}
      >
        {slides.map((s, idx) => (
          <div key={idx} className="min-w-full relative">
            {s.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={s.image} alt={s.title || ""} className="w-full h-[420px] md:h-[520px] object-cover" />
            )}
            {(s.title || s.subtitle) && (
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-end">
                <div className="p-8 text-white max-w-2xl">
                  {s.title && <h3 className="text-3xl font-bold mb-2">{s.title}</h3>}
                  {s.subtitle && <p className="opacity-90">{s.subtitle}</p>}
                  {s.url && (
                    <a href={s.url} className="inline-block mt-4 px-5 py-2 rounded-full text-sm font-semibold" style={{ background: "var(--secondary, #ffb400)", color: "#1a1a1a" }}>
                      Learn more
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {n > 1 && (
        <>
          <button
            onClick={() => go(-1)}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 hover:bg-white text-slate-800 text-xl flex items-center justify-center shadow"
            aria-label="Previous"
          >
            ‹
          </button>
          <button
            onClick={() => go(1)}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 hover:bg-white text-slate-800 text-xl flex items-center justify-center shadow"
            aria-label="Next"
          >
            ›
          </button>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {slides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setI(idx)}
                className={`w-2.5 h-2.5 rounded-full transition ${idx === i ? "bg-white scale-110" : "bg-white/50"}`}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
