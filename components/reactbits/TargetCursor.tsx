/* Target Cursor — React Bits style reticle cursor (David Haz, MIT + Commons Clause).
   Four corner brackets follow the pointer, spin at rest, and lock onto targets. */
"use client";
import { useEffect, useRef } from "react";

export default function TargetCursor({ targetSelector = "a, button, .cursor-target", spinDuration = 2.4 }: {
  targetSelector?: string; spinDuration?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const corners = Array.from(el.querySelectorAll<HTMLElement>(".tc-corner"));
    const dot = el.querySelector<HTMLElement>(".tc-dot")!;
    let locked: Element | null = null, mx = innerWidth / 2, my = innerHeight / 2, seen = false, angle = 0, raf = 0, last = performance.now();
    const pos = corners.map(() => ({ x: mx, y: my }));
    const move = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; seen = true;
      locked = (e.target as Element).closest?.(targetSelector) ?? null; };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!locked) angle += (Math.PI * 2 / spinDuration) * dt;
      let targets: [number, number][];
      if (locked) { const r = locked.getBoundingClientRect(), p = 7;
        targets = [[r.left - p, r.top - p], [r.right + p, r.top - p], [r.right + p, r.bottom + p], [r.left - p, r.bottom + p]];
      } else { const rad = 21;
        targets = [0, 1, 2, 3].map((i) => { const a = angle + i * Math.PI / 2 + Math.PI / 4;
          return [mx + Math.cos(a) * rad, my + Math.sin(a) * rad] as [number, number]; });
      }
      const k = 1 - Math.pow(0.0001, dt); // smooth spring-like follow
      corners.forEach((c, i) => { pos[i].x += (targets[i][0] - pos[i].x) * k; pos[i].y += (targets[i][1] - pos[i].y) * k;
        const rot = locked ? i * 90 : (angle * 180 / Math.PI) + 180 + i * 90; // bracket opens outward
        c.style.transform = `translate(${pos[i].x}px,${pos[i].y}px) translate(-50%,-50%) rotate(${rot}deg)`;
        c.style.opacity = seen ? "1" : "0"; });
      dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
      dot.style.opacity = seen ? "1" : "0";
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener("pointermove", move, { passive: true });
    return () => { window.removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, [targetSelector, spinDuration]);
  const corner = "tc-corner pointer-events-none absolute left-0 top-0 h-4 w-4 border-l-2 border-t-2 border-sky-300 opacity-0 transition-opacity duration-200 will-change-transform";
  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] hidden md:block">
      <span className={corner} /><span className={corner} /><span className={corner} /><span className={corner} />
      <span className="tc-dot pointer-events-none absolute left-0 top-0 h-1.5 w-1.5 rounded-full bg-sky-300 opacity-0 will-change-transform" />
    </div>
  );
}
