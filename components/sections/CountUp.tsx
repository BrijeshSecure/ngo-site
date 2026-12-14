"use client";

import { useEffect, useRef, useState } from "react";

export function CountUp({ value, suffix = "" }: { value: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !started.current) {
          started.current = true;
          // extract leading number
          const m = value.match(/(\d[\d,]*)/);
          if (!m) {
            setDisplay(value);
            return;
          }
          const target = parseInt(m[1].replace(/,/g, ""), 10);
          const prefix = value.slice(0, m.index);
          const suffixPart = value.slice((m.index || 0) + m[0].length);
          const dur = 1500;
          const t0 = performance.now();
          const tick = (t: number) => {
            const p = Math.min(1, (t - t0) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            setDisplay(prefix + Math.round(target * eased).toLocaleString("en-IN") + suffixPart + suffix);
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.4 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [value, suffix]);

  return <span ref={ref}>{display}</span>;
}
