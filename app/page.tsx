"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

const GhostFibers = dynamic(() => import("@/components/reactbits/GhostFibers"), { ssr: false });
const FlexCarousel = dynamic(() => import("@/components/reactbits/FlexCarousel"), { ssr: false });
const HoloCard = dynamic(() => import("@/components/reactbits/HoloCard"), { ssr: false });
const CrystalizedBall = dynamic(() => import("@/components/reactbits/CrystalizedBall"), { ssr: false });
const DitherVeil = dynamic(() => import("@/components/reactbits/DitherVeil"), { ssr: false });
const SplashCursor = dynamic(() => import("@/components/reactbits/SplashCursor"), { ssr: false });
const HeroThree = dynamic(() => import("@/components/HeroThree"), { ssr: false });

const WA = "https://wa.me/8801521404818";
const courses: [string, string, string, string[]][] = [
  ["01", "Web Design & Development", "HTML, CSS, JavaScript and modern tools — build real websites from zero, step by step.", ["HTML/CSS", "JavaScript", "Responsive", "Freelancing"]],
  ["02", "IT Support Service", "Practical skills to solve everyday computer, network and office IT problems yourself, with confidence.", ["Hardware", "Networking", "Troubleshooting", "Office tools"]],
  ["03", "Digital Marketing", "Facebook Pages, content and practical ways to reach real customers for your business or service online.", ["Facebook Page", "Content", "SEO basics", "Local business"]],
];
const journey = [
  ["2021", "BBS Population Census", "Data collector — field work with real people and real data."],
  ["2022 —", "Bogura Helpline", "IT Support Service at Bogura Helpline, serving local people with 33 digital services."],
  ["Trainer", "Skillguru · SEO Expate Bangladesh", "Short-course trainer in web and digital skills."],
  ["2025 — 2026", "e-Learning and Earning Ltd.", "Trainer, Web Design & Development — Bogura branch."],
];
const certs = [
  ["/images/certificates/nsda-web-design-level3.jpg", "NSDA Level-3 — Web Design & Development for Freelancing"],
  ["/images/certificates/nsda-it-support-level3.jpg", "NSDA Level-3 — IT Support Service"],
  ["/images/certificates/nsda-digital-marketing-level3.jpg", "NSDA Level-3 — Digital Marketing for Freelancing"],
  ["/images/certificates/programming-hero-web-development.jpg", "Programming Hero — Complete Web Development"],
  ["/images/certificates/dyd-freelancing-training.jpg", "DYD — Freelancing Training Course"],
];
// React Bits section backgrounds (replacing planet gates): GhostFibers
// dot-fiber waves in a different tint per section, desktop only, pauses offscreen.
function SectionBg({ color, secondary, light = false }: { color: string; secondary: string; light?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "600px" });
    io.observe(el); return () => io.disconnect();
  }, []);
  if (light) {
    // Mobile tier: alive but paint-cheap — tinted gradient + dot field that
    // drifts via transform only (see .section-bg-light), no WebGL, no blur.
    return (
      <div ref={ref} aria-hidden="true" className="section-bg-light pointer-events-none absolute inset-0 opacity-50"
        style={{ background: `radial-gradient(560px 380px at 82% 12%, ${color}33, transparent 62%), radial-gradient(480px 420px at 8% 88%, ${secondary}2e, transparent 62%)` }} />
    );
  }
  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-40">
      {near && <GhostFibers glowColor={color} layers={3} threads={30} fiberStyle="dots" hoverEffect="focus"
        mouseInteraction lineColor="#e8f4ff" secondaryColor={secondary} />}
    </div>
  );
}

const training = [
  { src: "/images/training/class-teaching.jpg", alt: "Sahed teaching in class", title: "In the classroom" },
  { src: "/images/training/class-wide.jpg", alt: "Full class at computers", title: "Learning by doing" },
  { src: "/images/training/class-aisle.jpg", alt: "Sahed with students", title: "With my students" },
];


// Doctor-Strange-style spark portal, recreated originally on canvas:
// dense short golden sparks flying tangentially around a glowing ring,
// like Sahed's reference GIF (the GIF asset itself is not used).
function SparkPortal() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = !window.matchMedia("(min-width: 768px) and (pointer: fine)").matches;
    const N = mobile ? 170 : 340;
    const sparks = Array.from({ length: N }, () => ({
      a: Math.random() * Math.PI * 2,
      r: 0.86 + Math.random() * 0.3,
      len: 0.05 + Math.random() * 0.16,
      sp: 0.012 + Math.random() * 0.03,
      w: 0.8 + Math.random() * 1.8,
      hue: 38 + Math.random() * 14,
      drift: (Math.random() - 0.5) * 0.003,
    }));
    let raf = 0, rot = 0, visible = false, frame = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.75);
      const size = canvas.clientWidth;
      canvas.width = size * dpr; canvas.height = size * dpr;
    };
    resize(); window.addEventListener("resize", resize);
    const draw = () => {
      // Cheap gate first (scroll position), computed-style only every
      // 8th frame: this loop runs from first load, before the portal
      // is anywhere near visible, and must not tax the hero frames.
      if (!reduced && (window.scrollY < window.innerHeight * 0.12 ||
          (++frame % 8 !== 0 && parseFloat(getComputedStyle(canvas.parentElement!).opacity) < 0.02))) {
        raf = requestAnimationFrame(draw); return;
      }
      const W = canvas.width, C = W / 2, R = W * 0.36;
      ctx.clearRect(0, 0, W, W);
      // warm halo
      const halo = ctx.createRadialGradient(C, C, R * 0.55, C, C, R * 1.45);
      halo.addColorStop(0, "rgba(0,0,0,0)");
      halo.addColorStop(0.72, "rgba(255,170,20,0.20)");
      halo.addColorStop(0.86, "rgba(255,190,40,0.34)");
      halo.addColorStop(1, "rgba(255,140,0,0)");
      ctx.fillStyle = halo; ctx.fillRect(0, 0, W, W);
      // bright core ring
      ctx.beginPath(); ctx.arc(C, C, R, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,214,90,0.95)"; ctx.lineWidth = W * 0.012;
      ctx.shadowColor = "rgba(255,170,20,0.9)"; ctx.shadowBlur = W * 0.045; ctx.stroke();
      ctx.beginPath(); ctx.arc(C, C, R * 0.965, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,240,190,0.8)"; ctx.lineWidth = W * 0.005; ctx.stroke();
      ctx.shadowBlur = 0;
      // tangential sparks
      ctx.lineCap = "round";
      for (const s of sparks) {
        s.a += s.sp; s.r += s.drift;
        if (s.r > 1.22 || s.r < 0.8) s.drift *= -1;
        const a = s.a + rot;
        const r1 = R * s.r, r2 = R * (s.r + (Math.random() - 0.5) * 0.05);
        const x1 = C + Math.cos(a) * r1, y1 = C + Math.sin(a) * r1;
        const x2 = C + Math.cos(a + s.len) * r2, y2 = C + Math.sin(a + s.len) * r2;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
        ctx.strokeStyle = `hsla(${s.hue},100%,${58 + Math.random() * 22}%,${0.45 + Math.random() * 0.55})`;
        ctx.lineWidth = s.w * (W / 520); ctx.stroke();
      }
      rot += 0.004;
      if (visible && !reduced) raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) draw();
    }, { threshold: 0.02 });
    io.observe(canvas);
    if (reduced) draw();
    return () => { io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="h-full w-full" />;
}

export default function Home() {
  const root = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const [menu, setMenu] = useState(false);
  const [tier, setTier] = useState<"desktop" | "mobile" | "reduced">("mobile");
  const desktop = tier === "desktop";
  const [webgl, setWebgl] = useState(false);
  const [sent, setSent] = useState(false);
  const [top, setTop] = useState(false);
  const [certFlip, setCertFlip] = useState<number | null>(null);
  // Heavy WebGL (Three stars + SplashCursor) mounts only after the hero
  // has painted and the browser is idle, so first reload stays fluent
  // instead of compiling three WebGL programs in the first frames.
  const [fxReady, setFxReady] = useState(false);
  useEffect(() => {
    const w = window as unknown as { requestIdleCallback?: (cb: () => void, o?: object) => number; cancelIdleCallback?: (id: number) => void };
    let t = 0; let idle = 0;
    t = window.setTimeout(() => {
      if (w.requestIdleCallback) idle = w.requestIdleCallback(() => setFxReady(true), { timeout: 1800 });
      else setFxReady(true);
    }, 700);
    return () => { clearTimeout(t); if (idle && w.cancelIdleCallback) w.cancelIdleCallback(idle); };
  }, []);
  // Menu: Escape closes, body scroll locked while open
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); };
    document.addEventListener("keydown", onKey);
    // No body overflow lock: with Lenis + delayed passive effects it
    // could stay "hidden" after closing and freeze all scrolling.
    return () => { document.removeEventListener("keydown", onKey); };
  }, [menu]);

  useEffect(() => {
    // Reload always starts at the hero top, never restored mid-page
    // (Sahed 2026-12-16: local reload was stuck in the middle).
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    const mq = window.matchMedia("(min-width: 768px) and (pointer: fine)");
    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const applyTier = () => setTier(mqReduce.matches ? "reduced" : mq.matches ? "desktop" : "mobile");
    applyTier();
    mq.addEventListener("change", applyTier);
    mqReduce.addEventListener("change", applyTier);
    try { setWebgl(!!document.createElement("canvas").getContext("webgl2")); } catch { setWebgl(false); }
    const onScroll = () => setTop(window.scrollY > 900);
    window.addEventListener("scroll", onScroll, { passive: true });
    gsap.registerPlugin(ScrollTrigger);
    let lenis: Lenis | null = null;
    let raf = 0;
    if (mq.matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
      lenisRef.current = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      const loop = (t: number) => { lenis?.raf(t); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    }
    // Original flexible ping-pong letter physics, restored from git history
    // (Astro build, commit 12341d3 src/layouts/Layout.astro): cursor
    // direction/velocity pushes letters, under-damped springs bounce them
    // back with elastic overshoot. Calm and flexible, never jumping.
    // The Next.js rewrite had clamped this to 3px, so it looked dead.
    const springCleanups: (() => void)[] = [];
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
        window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      type SpringLetter = { el: HTMLElement; x: number; y: number; vx: number; vy: number; r: number; vr: number };
      const springLetters = (host: HTMLElement | null, els: HTMLElement[],
        radius: number, push: number, stiffness: number, damping: number, maxDisp: number) => {
        if (!host || !els.length) return;
        const letters: SpringLetter[] = els.map((el) => ({ el, x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0 }));
        let homes: { x: number; y: number }[] = [];
        const measureHomes = () => {
          homes = letters.map((L) => {
            const rect = L.el.getBoundingClientRect();
            return { x: rect.left + rect.width / 2 - L.x, y: rect.top + window.scrollY + rect.height / 2 - L.y };
          });
        };
        const ptr = { x: -9999, y: -9999, vx: 0, vy: 0, inside: false, t: 0 };
        let running = false;
        const tick = (_time: number, deltaMs: number) => {
          const steps = 2, dt = Math.min(2, Math.max(0.25, deltaMs / 16.667)) / steps;
          let settled = !ptr.inside;
          letters.forEach((L, i) => {
            const hx = homes[i].x, hy = homes[i].y - window.scrollY;
            for (let sIdx = 0; sIdx < steps; sIdx++) {
              let ax = -stiffness * L.x - damping * L.vx;
              let ay = -stiffness * L.y - damping * L.vy;
              if (ptr.inside) {
                const dx = hx + L.x - ptr.x, dy = hy + L.y - ptr.y;
                const dist = Math.max(12, Math.hypot(dx, dy));
                if (dist < radius) {
                  const fall = Math.pow(1 - dist / radius, 2);
                  ax += (dx / dist) * fall * push + ptr.vx * fall * 0.014;
                  ay += (dy / dist) * fall * push * 0.8 + ptr.vy * fall * 0.014;
                  ax += Math.sin(_time * 3.1 + i * 1.7) * fall * push * 0.05;
                  ay += Math.cos(_time * 2.6 + i * 2.3) * fall * push * 0.05;
                }
              }
              L.vx += ax * dt; L.vy += ay * dt;
              L.x += L.vx * dt; L.y += L.vy * dt;
              const disp = Math.hypot(L.x, L.y);
              if (disp > maxDisp) { L.x *= maxDisp / disp; L.y *= maxDisp / disp; L.vx *= 0.6; L.vy *= 0.6; }
              const rTarget = Math.max(-16, Math.min(16, L.vx * 1.15));
              L.vr += ((rTarget - L.r) * 0.07 - L.vr * 0.22) * dt;
              L.r += L.vr * dt;
            }
            L.el.style.transform = `translate3d(${L.x.toFixed(2)}px,${L.y.toFixed(2)}px,0) rotate(${L.r.toFixed(2)}deg)`;
            if (Math.abs(L.x) > 0.06 || Math.abs(L.y) > 0.06 || Math.abs(L.vx) > 0.06 || Math.abs(L.vy) > 0.06) settled = false;
          });
          ptr.vx *= 0.82; ptr.vy *= 0.82;
          if (settled) {
            letters.forEach((L) => { L.x = L.y = L.vx = L.vy = L.r = L.vr = 0; L.el.style.transform = ""; });
            gsap.ticker.remove(tick); running = false;
          }
        };
        const wake = () => { if (!running) { measureHomes(); running = true; gsap.ticker.add(tick); } };
        const onMove = (e: PointerEvent) => {
          const now = performance.now(), dtMs = Math.max(8, now - (ptr.t || now));
          ptr.vx = (e.clientX - ptr.x) / dtMs * 16.667;
          ptr.vy = (e.clientY - ptr.y) / dtMs * 16.667;
          ptr.x = e.clientX; ptr.y = e.clientY; ptr.t = now; ptr.inside = true;
          wake();
        };
        const onLeave = () => { ptr.inside = false; wake(); };
        host.addEventListener("pointermove", onMove, { passive: true });
        host.addEventListener("pointerleave", onLeave);
        springCleanups.push(() => { host.removeEventListener("pointermove", onMove); host.removeEventListener("pointerleave", onLeave); gsap.ticker.remove(tick); });
      };
      // exact original parameters: big name, then small logo name
      springLetters(document.querySelector<HTMLElement>(".hero-name"),
        gsap.utils.toArray<HTMLElement>(".hero-name .spring-letter"), 300, 2.6, 0.032, 0.095, 58);
      springLetters(document.querySelector<HTMLElement>(".logo-btn"),
        gsap.utils.toArray<HTMLElement>(".logo-letter"), 110, 1.5, 0.055, 0.12, 17);
    }
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add({
        isDesktop: "(min-width: 768px) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
        isMobile: "(max-width: 767px) and (prefers-reduced-motion: no-preference), (pointer: coarse) and (prefers-reduced-motion: no-preference)",
        reduceMotion: "(prefers-reduced-motion: reduce)",
      }, (mmCtx) => {
      const { isDesktop, reduceMotion } = mmCtx.conditions as { isDesktop: boolean; isMobile: boolean; reduceMotion: boolean };
      if (reduceMotion) {
        // Static tier: everything visible, no pin, no portal, no reveals.
        gsap.set(".work-cube,.journey-step,.tilt-card,.reveal,.anim-heading,.anim-card,.anim-row,.anim-img,.anim-cert,.anim-fade,.anim-course,.courses-page,.page-edge,.section-page,.anim-parallax-img", { clearProps: "all", opacity: 1 });
        gsap.set(".spark-portal,.aperture", { opacity: 0 });
        return;
      }
      const mob = !isDesktop;
      // Hero entrance: calm stagger on load (name container opacity only,
      // so spring-letter physics and scroll shift stay untouched)
      gsap.fromTo(".hero-eyebrow", { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", delay: 0.05 });
      gsap.fromTo(".hero-name", { opacity: 0 }, { opacity: 1, duration: 0.9, ease: "power2.out", delay: 0.15 });
      gsap.fromTo(".hero-content .hero-sub", { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", delay: 0.35 });
      gsap.fromTo(".hero-cta", { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", delay: 0.5 });
      // Scroll (Sahed 2026-12-15): the whole SAHED name shifts left
      // together -- D is NOT held/pinned or morphed. From the middle a
      // Doctor-Strange spark portal starts small, spinning as it grows,
      // and About emerges from inside it before it fully opens.
      // Sahed 2026-12-15/16: scrolling DOWN shows portal + "practically"
      // aperture; scrolling back UP, at the marquee ribbon point the hero
      // must come directly — ring and practically text hidden, no empty
      // aperture strip above the marquee, no jerk. The old trigger fired
      // 350px after the pin ended, by which time the aperture strip above
      // the marquee was already on screen, and the immediate jump fought
      // Lenis/momentum. Now: trigger the moment upward scroll reaches the
      // marquee's document position, hide portal+aperture, and glide
      // smoothly to the top while the scrub reverses the hero back in.
      let portalSkipping = false;
      let portalArmed = false; // true once scrolled well past the marquee
      let pinEnd = window.innerHeight * (mob ? 1.2 : 1.75);
      let marqueeTop = pinEnd + window.innerHeight;
      let skipRaf = 0;
      const measurePortal = () => {
        const m = document.querySelector<HTMLElement>(".marquee");
        if (m) marqueeTop = m.getBoundingClientRect().top + window.scrollY;
      };
      const finishSkip = () => {
        window.setTimeout(() => {
          document.body.classList.remove("portal-skip");
          portalSkipping = false;
        }, 300);
      };
      const cancelSkip = () => {
        if (!portalSkipping) return;
        cancelAnimationFrame(skipRaf);
        document.body.classList.remove("portal-skip");
        portalSkipping = false;
      };
      const skipToHero = () => {
        if (portalSkipping) return;
        portalSkipping = true;
        portalArmed = false;
        document.body.classList.add("portal-skip");
        if (lenis) {
          lenis.scrollTo(0, { duration: 0.7, lock: true, onComplete: finishSkip });
        } else {
          const from = window.scrollY, t0 = performance.now(), dur = 600;
          const step = (t: number) => {
            const k = Math.min(1, (t - t0) / dur);
            const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
            window.scrollTo(0, from * (1 - e));
            if (k < 1 && portalSkipping) skipRaf = requestAnimationFrame(step);
            else if (portalSkipping) finishSkip();
          };
          skipRaf = requestAnimationFrame(step);
        }
      };
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ".hero", start: "top top", end: mob ? "+=120%" : "+=175%", pin: true, scrub: mob ? 0.5 : 0.85, anticipatePin: 1, invalidateOnRefresh: true,
          onRefresh: (self) => { pinEnd = self.end; measurePortal(); },
          // Backup: upward scroll already inside the pin zone still skips.
          onUpdate: (self) => {
            if (!portalSkipping && portalArmed && self.direction === -1 &&
                self.progress < 0.995 && self.progress > 0.001) skipToHero();
          },
        },
      });
      // fromTo with explicit start values (immediateRender off so the load
      // entrance still plays): plain .to() captured opacity 0 from the
      // entrance tween, so hero text/buttons never came back after the
      // up-scroll skip reversed the timeline.
      tl.fromTo(".hero-photo",
          mob ? { opacity: 1, scale: 1 } : { opacity: 1, scale: 1, filter: "blur(0px)" },
          mob ? { opacity: 0.08, scale: 1.04, duration: 1.1, ease: "none", immediateRender: false }
              : { opacity: 0.1, scale: 1.05, filter: "blur(6px)", duration: 1.1, ease: "none", immediateRender: false }, 0)
        .fromTo(".hero-sub", { opacity: 1, y: 0 }, { opacity: 0, y: -30, duration: 0.55, ease: "none", immediateRender: false }, 0)
        .fromTo(".hero-cta", { opacity: 1, y: 0 }, { opacity: 0, y: 30, duration: 0.55, ease: "none", immediateRender: false }, 0)
        .fromTo(".hero-name", { x: 0, opacity: 1, rotate: 0 },
          { x: () => -window.innerWidth * 0.42, opacity: 0.12, rotate: -3, duration: 1.5, ease: "power1.inOut", immediateRender: false }, 0.1)
        .fromTo(".spark-portal", { xPercent: -50, yPercent: -50, scale: 0.04, rotation: -240, opacity: 0 },
          { scale: 1, rotation: 120, opacity: 1, duration: 1.15, ease: "sine.inOut" }, 0.45)
        // About visible inside the portal while it is still opening
        .fromTo(".aperture",
          mob ? { opacity: 0 } : { clipPath: "circle(0% at 50% 50%)", opacity: 1 },
          mob ? { opacity: 1, duration: 0.7, ease: "sine.inOut" } : { clipPath: "circle(17% at 50% 50%)", duration: 0.7, ease: "sine.inOut" }, 1.0)
        .fromTo(".aperture-inner", { scale: 0.9, opacity: 0.35 }, { scale: 0.97, opacity: 0.9, duration: 0.7, ease: "sine.inOut" }, 1.0)
        .to(".spark-portal", { scale: 3.4, rotation: 330, opacity: 0.95, duration: 1.0, ease: "sine.inOut" }, 1.6)
        .to(".aperture", mob ? { opacity: 1, duration: 1.0, ease: "sine.inOut" } : { clipPath: "circle(115% at 50% 50%)", duration: 1.0, ease: "sine.inOut" }, 1.6)
        .to(".aperture-inner", { scale: 1, opacity: 1, duration: 1.0, ease: "sine.inOut" }, 1.6)
        .to(".spark-portal", { opacity: 0, duration: 0.35, ease: "none" }, 2.35);
      // Intercept upward scroll AT the marquee ribbon: the instant the
      // marquee would reveal the aperture ("practically" + empty space)
      // above it, glide straight to the hero with ring/aperture hidden.
      measurePortal();
      let lastY = window.scrollY;
      const onUpScroll = () => {
        const y = window.scrollY;
        if (y > marqueeTop + 120) portalArmed = true;
        if (!portalSkipping && portalArmed && y < lastY && y <= marqueeTop + 4) skipToHero();
        lastY = y;
      };
      window.addEventListener("scroll", onUpScroll, { passive: true });
      // User reversing back down mid-glide cancels the skip, so the
      // down-scroll portal experience replays normally.
      const onWheel = (e: WheelEvent) => { if (portalSkipping && e.deltaY > 0) cancelSkip(); };
      let touchStartY = 0;
      const onTouchStart = (e: TouchEvent) => { touchStartY = e.touches[0]?.clientY ?? 0; };
      const onTouchMove = (e: TouchEvent) => {
        const cy = e.touches[0]?.clientY ?? 0;
        if (portalSkipping && touchStartY - cy > 24) cancelSkip(); // finger up = scroll down
      };
      window.addEventListener("wheel", onWheel, { passive: true });
      window.addEventListener("touchstart", onTouchStart, { passive: true });
      window.addEventListener("touchmove", onTouchMove, { passive: true });
      springCleanups.push(() => {
        window.removeEventListener("scroll", onUpScroll);
        window.removeEventListener("wheel", onWheel);
        window.removeEventListener("touchstart", onTouchStart);
        window.removeEventListener("touchmove", onTouchMove);
        cancelAnimationFrame(skipRaf);
      });
      // --- Section transition system: each section enters its own way ---
      const D = mob ? 0.55 : 1; // mobile: shorter travel, same life
      // Headings: rise + slight skew settle, word-feel without splitting DOM
      gsap.utils.toArray<HTMLElement>(".anim-heading").forEach((el) => {
        gsap.fromTo(el, { y: 46 * D + 14, opacity: 0, skewY: mob ? 0 : 2 },
          { y: 0, opacity: 1, skewY: 0, duration: mob ? 0.7 : 1, ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true } });
      });
      // Eyebrow labels: slide in from left with tracking settle
      gsap.utils.toArray<HTMLElement>(".anim-eyebrow").forEach((el) => {
        gsap.fromTo(el, { x: -28, opacity: 0 }, { x: 0, opacity: 1, duration: 0.7, ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true } });
      });
      // Cards: batched stagger as they enter together
      ScrollTrigger.batch(".anim-card", {
        start: "top 90%", once: true,
        onEnter: (els) => gsap.fromTo(els, { y: 44 * D + 10, opacity: 0, scale: 0.97, rotationX: mob ? 14 : 26, transformPerspective: 900 },
          { y: 0, opacity: 1, scale: 1, rotationX: 0, duration: mob ? 0.6 : 0.85, stagger: 0.09, ease: "back.out(1.25)", overwrite: true }),
      });
      gsap.set(".anim-card", { opacity: 0 });
      // Course / list rows: slide from alternating sides
      gsap.utils.toArray<HTMLElement>(".anim-row").forEach((el, i) => {
        gsap.fromTo(el, { x: (i % 2 ? 1 : -1) * (mob ? 22 : 56), opacity: 0 },
          { x: 0, opacity: 1, duration: mob ? 0.65 : 0.9, ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 90%", once: true } });
      });
      // About -> Courses: the Courses section opens like a book page
      // (KPR-style world change, original implementation). The whole
      // section content is hinged on its left edge and un-rotates in 3D
      // as it scrolls in, scrubbed so the reader controls the flip.
      // Transform/opacity only; mobile gets a shallower angle.
      gsap.fromTo(".courses-page",
        { rotationY: mob ? -7 : -16, x: mob ? 18 : 64, opacity: 0.25, transformOrigin: "left center", transformPerspective: mob ? 900 : 1400 },
        { rotationY: 0, x: 0, opacity: 1, ease: "none",
          scrollTrigger: { trigger: "#courses", start: "top 96%", end: "top 38%", scrub: mob ? 0.4 : 0.7 } });
      // Glowing page edge sweeps across while the page turns, then fades.
      gsap.fromTo(".page-edge", { scaleX: 0, opacity: 0 },
        { scaleX: 1, opacity: 1, ease: "none",
          scrollTrigger: { trigger: "#courses", start: "top 92%", end: "top 55%", scrub: 0.5 } });
      gsap.to(".page-edge", { opacity: 0, ease: "none",
        scrollTrigger: { trigger: "#courses", start: "top 55%", end: "top 38%", scrub: 0.5 } });
      // Course cards: 3D flip-up entrance, staggered (lighter on mobile)
      gsap.set(".anim-course", { opacity: 0, transformPerspective: 1000 });
      ScrollTrigger.batch(".anim-course", {
        start: "top 92%", once: true,
        onEnter: (els) => gsap.fromTo(els,
          { y: mob ? 40 : 72, opacity: 0, rotationX: mob ? 20 : 38, rotationY: mob ? 0 : -8, scale: 0.96 },
          { y: 0, opacity: 1, rotationX: 0, rotationY: 0, scale: 1, duration: mob ? 0.7 : 0.95,
            stagger: 0.14, ease: "back.out(1.3)", overwrite: true }),
      });

      // Every following section opens like a turning page too, alternating
      // hinge side (KPR-style world change): Work/Certificates/Contact
      // hinge right, Journey/Students hinge left. Scrubbed, transform only.
      gsap.utils.toArray<HTMLElement>(".section-page").forEach((el) => {
        const dir = el.dataset.flip === "right" ? 1 : -1;
        gsap.fromTo(el,
          { rotationY: dir * (mob ? 6 : 13), x: dir * (mob ? -16 : -52), opacity: 0.3,
            transformOrigin: dir > 0 ? "right center" : "left center", transformPerspective: mob ? 900 : 1400 },
          { rotationY: 0, x: 0, opacity: 1, ease: "none",
            scrollTrigger: { trigger: el.closest("section"), start: "top 96%", end: "top 40%", scrub: mob ? 0.4 : 0.7 } });
      });
      // Work image: slow parallax drift inside its frame area
      gsap.utils.toArray<HTMLElement>(".anim-parallax-img").forEach((el) => {
        gsap.fromTo(el, { y: mob ? -10 : -26 }, { y: mob ? 10 : 26, ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      });
      // Images: clip reveal + inner settle (transform on wrapper only on mobile)
      gsap.utils.toArray<HTMLElement>(".anim-img").forEach((el) => {
        gsap.fromTo(el, mob ? { y: 34, opacity: 0, scale: 0.98 } : { clipPath: "inset(12% 6% 12% 6% round 24px)", opacity: 0.4, scale: 1.03 },
          { ...(mob ? { y: 0, scale: 1 } : { clipPath: "inset(0% 0% 0% 0% round 24px)", scale: 1 }), opacity: 1,
            duration: mob ? 0.7 : 1.05, ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true } });
      });
      // Certificates: flip up in 3D, staggered — the scroll moment Sahed asked for
      gsap.set(".anim-cert", { opacity: 0, transformPerspective: 900 });
      ScrollTrigger.batch(".anim-cert", {
        start: "top 92%", once: true,
        onEnter: (els) => gsap.fromTo(els,
          { y: mob ? 46 : 80, opacity: 0, rotationX: mob ? 24 : 42, rotationY: mob ? 0 : -10, scale: 0.94 },
          { y: 0, opacity: 1, rotationX: 0, rotationY: 0, scale: 1, duration: mob ? 0.75 : 1.05,
            stagger: 0.13, ease: "back.out(1.35)", overwrite: true }),
      });
      // About photo tilt (pointer, desktop; gentle touch drag on mobile via pointermove)
      gsap.utils.toArray<HTMLElement>(".tilt-card").forEach((el) => {
        const rx = gsap.quickTo(el, "rotationX", { duration: 0.5, ease: "power3.out" });
        const ry = gsap.quickTo(el, "rotationY", { duration: 0.5, ease: "power3.out" });
        gsap.set(el, { transformPerspective: 900 });
        const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); ry(((e.clientX-r.left)/r.width-0.5)*(mob?8:14)); rx(-((e.clientY-r.top)/r.height-0.5)*(mob?8:14)); };
        const leave = () => { rx(0); ry(0); };
        el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
        springCleanups.push(() => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); });
      });
      // Work cube: image block rotates in 3D as it crosses viewport
      gsap.fromTo(".work-cube", { rotationY: mob?-10:-24, rotationX: mob?4:8, transformPerspective: 1100 },
        { rotationY: mob?10:24, rotationX: mob?-4:-8, ease: "none",
          scrollTrigger: { trigger: "#work", start: "top 85%", end: "bottom 30%", scrub: 0.7 } });
      // Journey road: progress line fills, steps drift past alternately
      gsap.fromTo(".journey-progress", { scaleY: 0 }, { scaleY: 1, transformOrigin: "top", ease: "none",
        scrollTrigger: { trigger: ".journey-steps", start: "top 75%", end: "bottom 45%", scrub: 0.5 } });
      gsap.utils.toArray<HTMLElement>(".journey-step").forEach((el,i)=>{
        gsap.fromTo(el,{x:(i%2?1:-1)*(mob?8:28)},{x:0,ease:"none",scrollTrigger:{trigger:el,start:"top 95%",end:"top 45%",scrub:0.6}});
      });
      // Parallax backdrop words (ABOUT etc.): slow drift scrub, transform only
      gsap.utils.toArray<HTMLElement>(".anim-parallax").forEach((el) => {
        gsap.fromTo(el, { yPercent: -14 }, { yPercent: 14, ease: "none",
          scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
      });
      // Remaining plain reveals: gentler, once only
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((el) => {
        gsap.fromTo(el, { y: 36 * D + 8, opacity: 0 }, { y: 0, opacity: 1, duration: mob ? 0.65 : 0.9, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true } });
      });
      });
    }, root);
    return () => { springCleanups.forEach((f) => f()); ctx.revert(); mm.revert(); cancelAnimationFrame(raf); lenis?.destroy(); window.removeEventListener("scroll", onScroll); mq.removeEventListener("change", applyTier); mqReduce.removeEventListener("change", applyTier); };
  }, []);

  const go = (id: string) => {
    setMenu(false);
    // Wait a frame so the menu's body scroll-lock is released first,
    // otherwise scrollIntoView is swallowed (desktop/Lenis especially).
    requestAnimationFrame(() => setTimeout(() => {
      const el = document.querySelector(id);
      if (!el) return;
      // Lenis owns desktop scrolling: native scrollIntoView is ignored.
      if (lenisRef.current) lenisRef.current.scrollTo(el as HTMLElement, { duration: 1.4 });
      else el.scrollIntoView({ behavior: "smooth" });
    }, 30));
  };

  return (
    <div ref={root} className="relative">
      {desktop && webgl && fxReady && <SplashCursor colors={["#3b82f6"]} rainbow={false} intensity={0.32} size={0.42} force={0.55} swirl={1.4} trail={0.55} momentum={0.7} shading={0.35} glow={0.07} quality="medium" zIndex={90} style={{}} />}
      {/* HUD */}
      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-4 py-3 sm:px-8">
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="logo-btn glass flex items-center gap-2 rounded-full py-1 pl-1 pr-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <span className="relative block h-10 w-10 shrink-0">
            <span aria-hidden="true" className="logo-orbit absolute inset-0 rounded-full border border-dashed border-sky-300/70"><span className="logo-dot absolute -top-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-sky-300" /></span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/sahed-avatar.jpg" alt="Sahed" className="absolute inset-[3px] h-[34px] w-[34px] rounded-full object-cover" />
          </span>
          <span className="logo-word font-grotesk text-sm font-bold tracking-wide" aria-label="SAHED.">{"SAHED.".split("").map((c, i) => <span key={i} className="logo-letter inline-block">{c}</span>)}</span>
        </button>
        <button onClick={() => setMenu(true)} aria-haspopup="true" aria-expanded={menu} className="menu-btn glass rounded-full px-5 py-2.5 font-grotesk text-sm">Menu ☰</button>
      </header>
      {menu && createPortal(
        <div role="dialog" aria-modal="true" aria-label="Menu" className="menu-overlay fixed inset-0 z-[80] flex flex-col items-center justify-center gap-2 bg-[#070b12]/95">
          <button onClick={() => setMenu(false)} aria-label="Close menu" className="menu-close absolute right-6 top-5 text-3xl">×</button>
          {[["About", "#about"], ["Courses", "#courses"], ["Work", "#work"], ["Journey", "#journey"], ["Certificates", "#certificates"], ["Students", "#students"], ["Contact", "#contact"]].map(([l, id], i) => (
            <button key={id} onClick={() => go(id)} style={{ animationDelay: `${0.08 + i * 0.07}s` }} className="menu-link font-display py-2 text-4xl hover:text-sky-300 sm:text-5xl">{l}</button>
          ))}
          <p className="menu-link mt-8 text-sky-200/70" style={{ animationDelay: "0.62s" }}>ツ Şªн६đ</p>
        </div>, document.body)}

      {/* HERO */}
      <section className="hero relative h-[100svh] overflow-hidden">
        <div className="hero-photo absolute inset-0">
          <div className="hero-stars absolute inset-0 bg-[radial-gradient(1100px_600px_at_18%_20%,rgba(56,189,248,.16),transparent_60%),radial-gradient(900px_700px_at_85%_85%,rgba(37,99,235,.18),transparent_60%),linear-gradient(180deg,#0a1420,#070b12)]" />
          <div className="absolute bottom-[-9%] right-[-6%] top-[-4%] hidden w-[68%] sm:block">
            {desktop && !webgl && <img src="/images/sahed-cutout.webp" alt="" className="h-full w-full object-contain object-bottom" />}
            {desktop && webgl && <DitherVeil src="/images/sahed-cutout.webp" fit="contain" pattern="floyd" pixelSize={2} inkColor="#0a1420" paperColor="#e8f4ff" revealRadius={240} softness={0.6} linger={1.2} palette="duotone" levels={3} contrast={1.3} brightness={0.03} rimColor="#7dd3fc" rim={0.35} clickBurst />}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/sahed-cutout.webp" alt="Md Golam Rosul Khan" className="absolute bottom-0 right-0 top-[7%] h-[93%] w-full object-contain object-bottom opacity-90 sm:hidden" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070b12] via-[#070b12]/40 to-transparent sm:via-[#070b12]/25" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070b12] via-transparent to-[#070b12]/35" />
        </div>
        {tier !== "reduced" && fxReady && <div aria-hidden="true" className="fx-fade-in pointer-events-none absolute inset-0 z-[3]"><HeroThree mobile={!desktop} /></div>}
        <p className="absolute left-5 top-24 z-10 hidden font-mono text-[11px] uppercase tracking-[0.35em] text-sky-200/50 lg:block">Sahed — Trainer</p>
        <div aria-hidden="true" className="badge-spin pointer-events-none absolute bottom-[9%] left-[41%] z-[4] hidden h-28 w-28 text-sky-200/60 lg:block"><svg viewBox="0 0 120 120" className="h-full w-full"><defs><path id="circ" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0"/></defs><text fill="currentColor" fontSize="10.5" letterSpacing="2.5"><textPath href="#circ">TEACH • BUILD • LEARN • TEACH • BUILD • LEARN • </textPath></text></svg><span className="absolute inset-0 grid place-items-center text-lg">↓</span></div>
        <span aria-hidden="true" className="sparkle-dot absolute right-[38%] top-[18%] z-[4] hidden text-sky-200/70 lg:block">✦</span><span aria-hidden="true" className="sparkle-dot absolute right-[8%] top-[28%] z-[4] hidden text-sky-200/50 lg:block" style={{animationDelay:".7s"}}>✦</span>
        <p className="hero-eyebrow hero-sub absolute left-4 top-[19%] z-10 font-grotesk text-[11px] uppercase leading-loose tracking-[0.45em] text-sky-300 sm:left-8 sm:top-[20%] sm:text-sm lg:left-12">Md Golam Rosul Khan<br />Bogura, Bangladesh</p>
        <p aria-hidden="true" style={{ writingMode: "vertical-rl" }} className="trainer-backdrop font-display pointer-events-none absolute right-2 top-1/2 z-[1] hidden -translate-y-1/2 whitespace-nowrap text-[10.5vh] leading-none tracking-[0.04em] text-sky-200/[0.09] md:block">TRAINER</p>
        <div className="hero-content pointer-events-none relative z-10 flex h-full w-full flex-col justify-center px-4 sm:px-8 lg:px-12">
          <h1 className="hero-name font-display pointer-events-auto w-fit origin-left leading-[0.92]" aria-label="SAHED">
            <span className="letter-sahe inline-block"><span className="spring-letter inline-block">S</span></span><span className="letter-sahe inline-block"><span className="spring-letter inline-block">A</span></span>
            <span className="letter-sahe outline-text inline-block"><span className="spring-letter inline-block">H</span></span><span className="letter-sahe outline-text inline-block"><span className="spring-letter inline-block">E</span></span>
            <span className="letter-d outline-text inline-block"><span className="spring-letter inline-block">D</span></span>
          </h1>
          <div className="hero-sub mt-3 max-w-xl">
            <p className="text-lg text-sky-100/90 sm:text-xl">IT Trainer — Web Design &amp; Development, IT Support Service, Digital Marketing.</p>
            <p className="font-serif-i mt-1 text-sky-200/80">200+ students trained, learning by doing.</p>
          </div>
          <div className="hero-cta pointer-events-auto mt-6 flex w-fit flex-wrap gap-3">
            <button onClick={() => go("#courses")} className="rounded-full bg-sky-300 px-5 py-3.5 font-grotesk font-bold text-[#071018] sm:px-7">See my courses</button>
            <a href={WA} target="_blank" rel="noreferrer" className="glass rounded-full px-5 py-3.5 font-grotesk sm:px-7">Message on WhatsApp</a>
          </div>
        </div>
        <div aria-hidden="true" className="spark-portal pointer-events-none absolute left-1/2 top-1/2 z-[6] aspect-square w-[min(78vmin,620px)] opacity-0"><SparkPortal /></div>
        <div className="aperture pointer-events-none absolute inset-0 z-[5] overflow-hidden bg-[radial-gradient(900px_600px_at_50%_40%,rgba(56,189,248,.18),transparent_60%),linear-gradient(180deg,#0a1420,#070b12)] opacity-0" style={{ clipPath: "circle(0% at 50% 50%)" }}>
          <div className="aperture-inner flex h-full flex-col items-center justify-center px-6 text-center">
            <p className="font-grotesk text-xs uppercase tracking-[0.35em] text-sky-300">■ 01 — About</p>
            <p className="mt-4 max-w-3xl text-4xl font-bold leading-tight sm:text-6xl">I teach people to <span className="font-serif-i text-sky-300">build</span> with computers — patiently, practically.</p>
          </div>
        </div>
        <p className="scroll-cue absolute bottom-4 left-5 z-10 font-grotesk text-[11px] tracking-[0.4em] text-sky-200/60 sm:left-auto sm:right-6">SCROLL ↓</p>
      </section>

      {/* SKILLS MARQUEE */}
      <div className="marquee" aria-label="Skills"><div className="marquee-track"><div className="marquee-row"><span className="marquee-item">Web Design <span className="text-sky-300">✦</span></span><span className="marquee-item">HTML <span className="text-sky-300">✦</span></span><span className="marquee-item">CSS <span className="text-sky-300">✦</span></span><span className="marquee-item">JavaScript <span className="text-sky-300">✦</span></span><span className="marquee-item">IT Support Service <span className="text-sky-300">✦</span></span><span className="marquee-item">Networking <span className="text-sky-300">✦</span></span><span className="marquee-item">Digital Marketing <span className="text-sky-300">✦</span></span><span className="marquee-item">SEO <span className="text-sky-300">✦</span></span><span className="marquee-item">WordPress <span className="text-sky-300">✦</span></span><span className="marquee-item">Troubleshooting <span className="text-sky-300">✦</span></span><span className="marquee-item">Live Projects <span className="text-sky-300">✦</span></span><span className="marquee-item">Hands-on Training <span className="text-sky-300">✦</span></span></div><div className="marquee-row" aria-hidden="true"><span className="marquee-item">Web Design <span className="text-sky-300">✦</span></span><span className="marquee-item">HTML <span className="text-sky-300">✦</span></span><span className="marquee-item">CSS <span className="text-sky-300">✦</span></span><span className="marquee-item">JavaScript <span className="text-sky-300">✦</span></span><span className="marquee-item">IT Support Service <span className="text-sky-300">✦</span></span><span className="marquee-item">Networking <span className="text-sky-300">✦</span></span><span className="marquee-item">Digital Marketing <span className="text-sky-300">✦</span></span><span className="marquee-item">SEO <span className="text-sky-300">✦</span></span><span className="marquee-item">WordPress <span className="text-sky-300">✦</span></span><span className="marquee-item">Troubleshooting <span className="text-sky-300">✦</span></span><span className="marquee-item">Live Projects <span className="text-sky-300">✦</span></span><span className="marquee-item">Hands-on Training <span className="text-sky-300">✦</span></span></div></div></div>

      {/* ABOUT — fusion: big type (demo 1) + mission-file header (2) + education timeline (4) + glass cards (5) */}
      <section id="about" className="relative overflow-hidden py-20 sm:py-24">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(800px_500px_at_85%_20%,rgba(56,189,248,.12),transparent_60%)]" />
        <p aria-hidden="true" className="anim-parallax outline-text font-display pointer-events-none absolute -top-2 right-4 select-none text-[13vw] leading-none opacity-[0.07] lg:text-[9rem]">ABOUT</p>
        <div className="relative mx-auto max-w-7xl px-5 sm:px-10">
          <div className="reveal flex items-center justify-between border-b border-sky-200/15 pb-3 font-mono text-[11px] uppercase tracking-[0.3em] text-sky-200/60">
            <span>■ File 001 — About</span><span className="text-sky-300">● Logged</span>
          </div>
          <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1.35fr_1fr]">
            <div>
              <p className="reveal font-mono text-xs uppercase tracking-[0.35em] text-sky-300">{"// Who I am"}</p>
              <h2 className="anim-heading mt-4 text-4xl font-bold leading-[1.08] sm:text-6xl">I teach people to <span className="font-serif-i text-sky-300">build</span> with computers — patiently, practically.</h2>
              <p className="reveal mt-6 max-w-2xl text-base leading-relaxed text-sky-100/85 sm:text-lg">I&apos;m Md Golam Rosul Khan — Sahed — an IT trainer from Bogura. I teach Web Design &amp; Development, IT Support Service and Digital Marketing the way I learned them: by doing real work, step by step, until it clicks. 200+ students trained so far.</p>
              <div className="reveal mt-6 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                {["Quick learner", "Loves learning", "Curious", "Patient teacher", "Problem-solver"].map((t) => <span key={t} className="glass rounded-full px-4 py-2 text-center text-sm sm:text-left">{t}</span>)}
              </div>
              <div className="mt-8 grid grid-cols-3 gap-3">
                {[["200+", "students trained"], ["3", "subjects taught"], ["NSDA ×3", "Level-3 certified"]].map(([v, l]) => (
                  <div key={l} className="anim-card glass rounded-2xl px-3 py-4 text-center sm:px-4">
                    <p className="font-display text-xl text-sky-300 sm:text-2xl">{v}</p>
                    <p className="mt-1 text-[11px] uppercase tracking-wider text-sky-100/65">{l}</p>
                  </div>
                ))}
              </div>
              <div className="reveal mt-10 space-y-0 border-l border-sky-200/20 pl-6">
                {[["2022–2023", "MSc in Mathematics — National University"], ["2021", "BSc (Hons) in Mathematics — Govt. Azizul Haque College, Bogura"]].map(([y, d]) => (
                  <div key={y} className="relative pb-6 last:pb-0">
                    <span aria-hidden="true" className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full bg-sky-300" />
                    <p className="font-mono text-xs tracking-[0.25em] text-sky-300">{y}</p>
                    <p className="mt-1 text-sky-100/90">{d}</p>
                  </div>
                ))}
              </div>
            </div>
            {/* Photo slots: Sahed will supply 2–3 training photos himself.
                Slot 1 (main, landscape): him teaching/mentoring with main
                students visible. Slots 2–3 (landscape): classroom wide /
                group with students. Interim image is a placeholder only. */}
            {/* Chosen photos pending Sahed's approval. The earlier selfie was
                removed: the person beside him is his classmate, not a student.
                Third frame stays empty until Sahed supplies a photo. */}
            <div className="anim-img space-y-3">
              <figure className="tilt-card group relative w-full overflow-hidden rounded-3xl border border-sky-200/15">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/training/about-teaching-projector.jpg" alt="Sahed teaching with a projector in class" className="h-64 w-full object-cover transition-transform duration-700 group-hover:scale-[1.04] sm:h-80 lg:h-[400px]" />
                <figcaption className="glass absolute bottom-3 left-3 rounded-full px-4 py-1.5 text-xs">Teaching in class · Bogura</figcaption>
                <span aria-hidden="true" className="absolute right-4 top-4 text-sky-200/70">✦</span>
              </figure>
              <div className="grid grid-cols-2 gap-3">
                {[
                  ["/images/training/about-class-standing.jpg", "Sahed standing with students in class", "With my students"],
                  ["/images/training/about-class-wide.jpg", "Sahed in a full computer class", "In the classroom"],
                ].map(([src, alt, label]) => (
                  <figure key={src} className="tilt-card group relative overflow-hidden rounded-3xl border border-sky-200/15">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={alt} className="h-52 w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.04] sm:h-64 lg:h-[290px]" />
                    <figcaption className="glass absolute bottom-2 left-2 rounded-full px-3 py-1 text-[11px]">{label}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-3 min-[480px]:grid-cols-3 sm:gap-4">
            {[["Education", "MSc + BSc (Hons) in Mathematics — a teacher's patience, a mathematician's logic."], ["How I teach", "Patient, practical, learning by doing — real projects, not just theory."], ["Base", "Bogura, Bangladesh — training students in class and online."]].map(([h, d]) => (
              <div key={h} className="anim-card glass rounded-3xl p-5 transition-transform duration-300 hover:-translate-y-1 sm:p-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-sky-300">{h}</p>
                <p className="mt-2 text-sm leading-relaxed text-sky-100/85">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* COURSES */}
      <section id="courses" className="relative overflow-hidden py-24"><SectionBg color="#38bdf8" secondary="#2563eb" light={!desktop || !webgl} />
        <p aria-hidden="true" className="anim-parallax outline-text font-display pointer-events-none absolute -top-2 right-4 select-none text-[13vw] leading-none opacity-[0.07] lg:text-[9rem]">COURSES</p>
        <div aria-hidden="true" className="page-edge pointer-events-none absolute inset-x-0 top-0 h-[3px] origin-left bg-gradient-to-r from-sky-300 via-sky-100 to-transparent opacity-0" />
        <div className="courses-page relative mx-auto max-w-6xl px-5 sm:px-10">
        <p className="anim-eyebrow font-grotesk text-xs uppercase tracking-[0.35em] text-sky-300">■ 02 — What I teach</p>
        <h2 className="anim-heading mt-4 text-4xl font-bold sm:text-6xl">Courses</h2>
        <div className="course-fan mt-10 space-y-4">
          {courses.map(([n, title, desc, tags]) => (
            <div key={n} className="anim-course glass grid gap-3 rounded-3xl p-6 transition-transform duration-300 hover:-translate-y-1 sm:p-8 md:grid-cols-[90px_1fr_1.2fr] md:items-center">
              <span className="outline-text font-display text-5xl">{n}</span>
              <h3 className="text-2xl font-bold uppercase sm:text-3xl">{title}</h3>
              <div><p className="text-sky-100/80">{desc}</p>
                <div className="mt-3 flex flex-wrap gap-2">{tags.map((t) => <span key={t} className="glass rounded-full px-3 py-1 text-xs">{t}</span>)}</div></div>
            </div>
          ))}
        </div>
      </div>
      </section>

      {/* WORK */}
      <section id="work" className="relative overflow-hidden py-24"><p aria-hidden="true" className="anim-parallax outline-text font-display pointer-events-none absolute -top-2 right-4 select-none text-[13vw] leading-none opacity-[0.07] lg:text-[9rem]">WORK</p><SectionBg color="#fb923c" secondary="#9a3412" light={!desktop || !webgl} /><div data-flip="right" className="section-page relative mx-auto max-w-6xl px-5 sm:px-10">
        <p className="anim-eyebrow font-grotesk text-xs uppercase tracking-[0.35em] text-sky-300">■ 03 — Work</p>
        <h2 className="anim-heading mt-4 text-4xl font-bold sm:text-6xl">Bogura Helpline</h2>
        <div className="mt-10 grid items-center gap-10 md:grid-cols-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <div className="work-cube relative">
            <img src="/images/work/bogura-helpline-home.jpg" alt="Bogura Helpline website" className="anim-img anim-parallax-img w-full rounded-3xl border border-sky-200/15 shadow-[0_30px_80px_rgba(56,189,248,.25)]" />
            <span aria-hidden="true" className="work-cube-side" />
          </div>
          <div className="reveal space-y-4 text-sky-100/85">
            <p>33 digital services for local people — job applications, land services, admissions and more — at <a className="text-sky-300 underline" href="https://bogurahelpline.cv" target="_blank" rel="noreferrer">bogurahelpline.cv</a>.</p>
            <ul className="space-y-2">{["DEO toolkit / Chrome extension", "Math animation series for class 6–7", "RouterSync Android app"].map((w) => <li key={w} className="glass rounded-2xl px-5 py-3">{w}</li>)}</ul>
          </div>
        </div>
      </div>
      </section>

      {/* JOURNEY */}
      <section id="journey" className="relative overflow-hidden py-24"><p aria-hidden="true" className="anim-parallax outline-text font-display pointer-events-none absolute -top-2 right-4 select-none text-[13vw] leading-none opacity-[0.07] lg:text-[9rem]">JOURNEY</p>
        {desktop && webgl
          ? <div className="absolute inset-0 opacity-50"><GhostFibers glowColor="#38bdf8" layers={3} threads={56} fiberStyle="dots" hoverEffect="focus" mouseInteraction lineColor="#bfe6ff" secondaryColor="#2563eb" /></div>
          : <SectionBg color="#38bdf8" secondary="#2563eb" light />}
        <div data-flip="left" className="section-page relative mx-auto max-w-6xl px-5 sm:px-10">
          <p className="anim-eyebrow font-grotesk text-xs uppercase tracking-[0.35em] text-sky-300">■ 04 — Journey</p>
          <h2 className="anim-heading mt-4 text-4xl font-bold sm:text-6xl">The road so far</h2>
          <div className="journey-steps relative mt-12 space-y-5 pl-8 sm:pl-12">
            <span aria-hidden="true" className="journey-road"><span className="journey-progress" /></span>
            {journey.map(([y, t, d], i) => (
              <div key={t} className="journey-step anim-card glass relative rounded-3xl p-6 sm:p-8">
                <p className="font-grotesk text-xs text-sky-300">FILE 00{i + 1} · ● LOGGED · {y}</p>
                <h3 className="mt-2 text-2xl font-bold">{t}</h3><p className="mt-1 text-sky-100/80">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CERTIFICATES */}
      <section id="certificates" className="relative overflow-hidden py-24"><p aria-hidden="true" className="anim-parallax outline-text font-display pointer-events-none absolute -top-2 right-4 select-none text-[13vw] leading-none opacity-[0.07] lg:text-[9rem]">CERTIFIED</p><SectionBg color="#c4b5fd" secondary="#6d28d9" light={!desktop || !webgl} /><div data-flip="right" className="section-page relative mx-auto max-w-6xl px-5 sm:px-10">
        <p className="anim-eyebrow font-grotesk text-xs uppercase tracking-[0.35em] text-sky-300">■ 05 — Certificates &amp; Achievements · NSDA Level-3 ×3</p>
        <h2 className="anim-heading mt-4 text-4xl font-bold sm:text-6xl">Certified, three times over</h2>
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {certs.map(([src, label], i) => (
            <figure key={src} className="anim-cert">
              <button type="button" aria-label={`Flip certificate: ${label}`} aria-pressed={certFlip===i}
                onClick={() => setCertFlip(certFlip===i ? null : i)} className="cert-flip block w-full text-left">
                <span className={`cert-flip-inner ${certFlip===i ? "is-flipped" : ""}`}>
                  <span className="cert-face cert-front"><HoloCard image={src} alt={label} preset="bursts" intensity={0.7} edgeSparkle={0.6} glare={0.4} tiltMax={12} radius={16} width={340} idle={desktop} /></span>
                  <span className="cert-face cert-back glass">
                    <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-sky-300">Certificate</span>
                    <span className="mt-3 block text-xl font-bold leading-snug">{label}</span>
                    <span className="mt-4 block text-sm text-sky-100/75">Tap again to see the certificate.</span>
                  </span>
                </span>
              </button>
              <figcaption className="mt-3 text-sm text-sky-100/75">{label} · tap to flip</figcaption>
            </figure>
          ))}
        </div>
      </div>
      </section>

      {/* STUDENTS */}
      <section id="students" className="relative overflow-hidden py-24"><p aria-hidden="true" className="anim-parallax outline-text font-display pointer-events-none absolute -top-2 right-4 select-none text-[13vw] leading-none opacity-[0.07] lg:text-[9rem]">STUDENTS</p><SectionBg color="#2dd4bf" secondary="#0f766e" light={!desktop || !webgl} /><div data-flip="left" className="section-page relative mx-auto max-w-6xl px-5 sm:px-10">
        <p className="anim-eyebrow font-grotesk text-xs uppercase tracking-[0.35em] text-sky-300">■ 06 — My students</p>
        <h2 className="anim-heading mt-4 text-4xl font-bold sm:text-6xl">Learning by doing</h2>
        <div className="round-carousel-wrap anim-img relative mt-10">
          <div className="round-carousel" aria-label="Training photos rotating carousel">
            {training.map((t, i) => (
              <figure key={t.src} className="round-panel" style={{ transform: `rotateY(${i * 120}deg) translateZ(var(--carousel-r))` }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={t.src} alt={t.alt} className="h-full w-full rounded-3xl object-cover" />
                <figcaption className="glass absolute bottom-3 left-3 rounded-full px-4 py-1.5 text-xs">{t.title}</figcaption>
              </figure>
            ))}
          </div>
        </div>
        <p className="mt-4 text-center text-sm text-sky-100/60">Real class moments — the ring pauses when you hover or touch it.</p>
      </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="relative overflow-hidden py-24"><p aria-hidden="true" className="anim-parallax outline-text font-display pointer-events-none absolute -top-2 right-4 select-none text-[13vw] leading-none opacity-[0.07] lg:text-[9rem]">CONTACT</p><SectionBg color="#60a5fa" secondary="#1d4ed8" light={!desktop || !webgl} /><div data-flip="right" className="section-page relative mx-auto max-w-6xl px-5 sm:px-10">
        <p className="anim-eyebrow font-grotesk text-xs uppercase tracking-[0.35em] text-sky-300">■ 07 — Contact</p>
        <h2 className="anim-heading font-display mt-4 text-5xl sm:text-7xl">LET&apos;S TALK</h2>
        <div className="mt-12 grid gap-10 md:grid-cols-2">
          <div className="reveal space-y-1">
            {[["WhatsApp — fastest", "01521-404818", WA], ["Call", "01601-561858", "tel:+8801601561858"], ["Email", "sahed18khan@gmail.com", "mailto:sahed18khan@gmail.com"], ["Base", "Bogura, Bangladesh", "#contact"]].map(([l, v, href]) => (
              <a key={l} href={href} className="hairline flex items-center justify-between border-b py-5 transition hover:pl-2">
                <span className="font-grotesk text-xs uppercase tracking-widest text-sky-300">{l}</span><span className="font-bold">{v} →</span>
              </a>
            ))}
            <div className="flex gap-2 pt-5">
              <a className="glass rounded-full px-4 py-2 text-sm" href="https://github.com/Sahed96" target="_blank" rel="noreferrer">GitHub</a>
              <a className="glass rounded-full px-4 py-2 text-sm" href="https://www.linkedin.com/" target="_blank" rel="noreferrer">LinkedIn</a>
            </div>
          </div>
          <form className="reveal glass rounded-3xl p-6" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
            <p className="font-grotesk text-xs tracking-widest text-sky-300">✦ TRANSMISSION — ● OPEN</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-sm">Name<input required className="mt-1 w-full rounded-xl bg-white/5 px-4 py-3 outline-none ring-sky-300 focus:ring-2" /></label>
              <label className="text-sm">Phone / email<input required className="mt-1 w-full rounded-xl bg-white/5 px-4 py-3 outline-none ring-sky-300 focus:ring-2" /></label>
            </div>
            <label className="mt-4 block text-sm">Message<textarea required rows={4} className="mt-1 w-full rounded-xl bg-white/5 px-4 py-3 outline-none ring-sky-300 focus:ring-2" /></label>
            <div className="mt-5 text-right"><button className="rounded-full bg-sky-300 px-7 py-3 font-grotesk font-bold text-[#071018]">Send message →</button></div>
            {sent && <p className="mt-4 text-sm text-amber-200">Form is not connected yet — please message on WhatsApp for now.</p>}
          </form>
        </div>
      </div>
      </section>

      <footer className="hairline overflow-hidden border-t px-5 py-14 text-center sm:px-10">
        {/* CrystalizedBall with Sahed's photo inside — face stays clear,
            no letter/text over eyes or nose; caption sits below the orb. */}
        <div className="orb-wrap reveal relative mx-auto h-72 w-72 sm:h-80 sm:w-80">
          <span aria-hidden="true" className="orb-ring orb-ring-a" /><span aria-hidden="true" className="orb-ring orb-ring-b" />
          <div className="relative h-full w-full overflow-hidden rounded-full border border-sky-200/35 shadow-[inset_0_0_70px_rgba(191,230,255,.28),0_0_55px_rgba(59,130,246,.35)] sm:h-80 sm:w-80">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/sahed-bust.png" alt="Md Golam Rosul Khan"
            className="absolute bottom-[4%] left-1/2 h-[86%] w-auto -translate-x-1/2 object-contain drop-shadow-[0_0_45px_rgba(125,211,252,.45)] [mask-image:linear-gradient(to_bottom,black_82%,transparent)]" />
          {desktop && webgl ? (
            <div className="absolute inset-0 opacity-55">
              <CrystalizedBall preset="frost" color="#BFE6FF" size={0.92} crackle={0.18} fill={0.15}
                interactive hoverStrength={0.6} strands={3} flares={0.2} glow={0.55} sparks={0.15}
                particleCount={7000} motion="fall" particleShape="round" depth={0.7} sway={0.35}
                twinkle={0.35} haze={0} dustSpeed={0.6} intro />
            </div>
          ) : (
            <div aria-hidden="true" className="pointer-events-none absolute inset-[6%] rounded-full border border-sky-200/40 shadow-[inset_0_0_60px_rgba(191,230,255,.25),0_0_50px_rgba(125,211,252,.25)]" />
          )}
          </div>
        </div>
        <p className="font-display mt-8 text-3xl sm:text-5xl">Learn it. Build it. Launch it.</p>
        <p className="mt-4 text-sky-100/60">ツ Şªн६đ · Md Golam Rosul Khan · Bogura</p>
      </footer>

      <a href={WA} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp" title="WhatsApp" className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg">
        <svg viewBox="0 0 32 32" className="h-8 w-8 fill-current" aria-hidden="true"><path d="M16 3C9.4 3 4 8.3 4 14.9c0 2.3.7 4.5 1.9 6.4L4 29l7.9-1.8c1.3.6 2.7.9 4.1.9 6.6 0 12-5.3 12-11.9S22.6 3 16 3zm0 21.6c-1.4 0-2.7-.4-3.9-1l-.3-.2-2.9.7.8-2.8-.2-.3c-.8-1.3-1.2-2.7-1.2-4.2C8.3 11.5 11.8 8 16 8s7.7 3.5 7.7 7.8-3.4 8.8-7.7 8.8zm4.2-5.9c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1-.2.2-.6.8-.7.9-.1.2-.3.2-.5.1-2.2-1.1-3.6-2-5-4.4-.4-.6.4-.6 1-2 .1-.2 0-.4 0-.5l-.7-1.7c-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1.1 2.7c.1.2 1.9 3 4.7 4.1.6.3 1.1.4 1.5.6.6.2 1.2.2 1.6.1.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1 0-.1-.2-.2-.4-.3z"/></svg>
      </a>
      {top && <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Back to top" className="glass fixed bottom-24 right-6 z-50 flex h-11 w-11 items-center justify-center rounded-full">↑</button>}
    </div>
  );
}
