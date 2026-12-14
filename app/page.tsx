"use client";
import { useEffect, useRef, useState } from "react";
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

const WA = "https://wa.me/8801521404818";
const courses: [string, string, string, string[]][] = [
  ["01", "Web Design & Development", "HTML, CSS, JavaScript and modern tools — build real websites from zero, step by step.", ["HTML/CSS", "JavaScript", "Responsive", "Freelancing"]],
  ["02", "IT Support", "Practical skills to solve everyday computer, network and office IT problems yourself, with confidence.", ["Hardware", "Networking", "Troubleshooting", "Office tools"]],
  ["03", "Digital Marketing", "Facebook Pages, content and practical ways to reach real customers for your business or service online.", ["Facebook Page", "Content", "SEO basics", "Local business"]],
];
const journey = [
  ["2021", "BBS Population Census", "Data collector — field work with real people and real data."],
  ["2022 —", "Bogura Helpline", "IT Support at Bogura Helpline, serving local people with 33 digital services."],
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
function SectionBg({ color, secondary }: { color: string; secondary: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "600px" });
    io.observe(el); return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-40">
      {near && <GhostFibers glowColor={color} layers={3} threads={30} fiberStyle="dots" hoverEffect="focus"
        mouseInteraction lineColor="#e8f4ff" secondaryColor={secondary} />}
    </div>
  );
}

const training = [
  { src: "/images/training/with-student.jpg", alt: "Sahed mentoring a student", title: "Mentoring" },
  { src: "/images/training/class-teaching.jpg", alt: "Sahed teaching in class", title: "In the classroom" },
  { src: "/images/training/class-wide.jpg", alt: "Full class at computers", title: "Learning by doing" },
  { src: "/images/training/class-aisle.jpg", alt: "Sahed with students", title: "With my students" },
];

export default function Home() {
  const root = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState(false);
  const [desktop, setDesktop] = useState(false);
  const [webgl, setWebgl] = useState(false);
  const [sent, setSent] = useState(false);
  const [top, setTop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px) and (pointer: fine)");
    setDesktop(mq.matches);
    try { setWebgl(!!document.createElement("canvas").getContext("webgl2")); } catch { setWebgl(false); }
    const onScroll = () => setTop(window.scrollY > 900);
    window.addEventListener("scroll", onScroll, { passive: true });
    gsap.registerPlugin(ScrollTrigger);
    let lenis: Lenis | null = null;
    let raf = 0;
    if (mq.matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
      lenis.on("scroll", ScrollTrigger.update);
      const loop = (t: number) => { lenis?.raf(t); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    }
    // Flexible ping-pong name letters (same feel as the live site): loose
    // spring, long elastic overshoot, cursor direction/velocity pushes each
    // letter and it wobbles back slowly. Inner spans only, so the scroll
    // timeline on the outer spans never fights it.
    let springTick: (() => void) | null = null;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const letters = gsap.utils.toArray<HTMLElement>(".spring-letter, .logo-letter");
      const state = letters.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }));
      let pmx = -9999, pmy = -9999, t0 = performance.now();
      const onMove = (e: PointerEvent) => {
        const vx = e.clientX - pmx, vy = e.clientY - pmy;
        const first = pmx < -9000; pmx = e.clientX; pmy = e.clientY;
        if (first) return;
        const speed = Math.min(Math.hypot(vx, vy), 90);
        letters.forEach((el, i) => { const r = el.getBoundingClientRect();
          const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
          const dx = cx - e.clientX, dy = cy - e.clientY;
          const d = Math.max(Math.hypot(dx, dy), 1);
          const logo = el.classList.contains("logo-letter");
          const radius = logo ? 180 : 520;
          const f = Math.max(0, 1 - d / radius);
          const fall = f * f * (3 - 2 * f);
          // follow cursor direction + gentle push away from the cursor
          state[i].vx += (vx * 0.015 + (dx / d) * speed * 0.008) * fall * (logo ? 0.3 : 1);
          state[i].vy += (vy * 0.015 + (dy / d) * speed * 0.008) * fall * (logo ? 0.3 : 1); });
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      springTick = () => {
        const t = (performance.now() - t0) / 1000;
        letters.forEach((el, i) => { const st = state[i];
          const logo = el.classList.contains("logo-letter");
          // calm like the live site: gentle drift only, heavily damped,
          // no jumping / tir-bir. Small idle wave, soft settle.
          st.vx += -st.x * 0.02; st.vy += -st.y * 0.02;
          st.vx *= 0.86; st.vy *= 0.86;
          st.x += st.vx; st.y += st.vy;
          const lim = logo ? 1.2 : 3;
          st.x = Math.max(-lim, Math.min(lim, st.x));
          st.y = Math.max(-lim, Math.min(lim, st.y));
          const amp = logo ? 0.5 : 1.6;
          const waveY = Math.sin(t * 0.55 + i * 0.7) * amp;
          const waveX = Math.cos(t * 0.42 + i * 0.7) * amp * 0.4;
          const rot = st.x * 0.08 + Math.sin(t * 0.55 + i * 0.7) * (logo ? 0.3 : 0.5);
          el.style.transform = `translate(${(st.x + waveX).toFixed(2)}px,${(st.y + waveY).toFixed(2)}px) rotate(${rot.toFixed(2)}deg)`;
        });
      };
      gsap.ticker.add(springTick);
      (window as unknown as { __springCleanup?: () => void }).__springCleanup = () => window.removeEventListener("pointermove", onMove);
    }
    const ctx = gsap.context(() => {
      // Sadid-style pinned hero: photo fades, SAHE splits away, D -> O ring, aperture opens
      const tl = gsap.timeline({
        scrollTrigger: { trigger: ".hero", start: "top top", end: "+=160%", pin: true, scrub: 0.85, anticipatePin: 1, invalidateOnRefresh: true },
      });
      tl.to(".hero-photo", { opacity: 0.08, scale: 1.05, filter: "blur(6px)", duration: 1, ease: "none" }, 0)
        .to(".hero-sub", { opacity: 0, y: -30, duration: 0.5, ease: "none" }, 0)
        .to(".hero-cta", { opacity: 0, y: 30, duration: 0.5, ease: "none" }, 0)
        .to(".letter-sahe", { x: () => -window.innerWidth * 0.45, opacity: 0, rotate: -6, stagger: 0.06, duration: 1, ease: "power1.in" }, 0.3)
        // D stays exactly in place (Sahed, 2026-12-14): a Doctor-Strange
        // style portal orb emerges rotating from the middle of the D,
        // then the aperture opens from that same spot with About inside.
        .set(".portal-orb", {
          left: () => { const d = document.querySelector(".letter-d")!.getBoundingClientRect(); return d.left + d.width / 2; },
          top: () => { const d = document.querySelector(".letter-d")!.getBoundingClientRect(); return d.top + d.height / 2; },
        }, 0)
        .fromTo(".portal-orb", { scale: 0.08, rotation: -200, opacity: 0 },
          { scale: 1, rotation: 160, opacity: 1, duration: 0.95, ease: "sine.inOut" }, 0.55)
        .to(".portal-orb", { scale: 5.2, rotation: 340, opacity: 0.9, duration: 1.0, ease: "sine.inOut" }, 1.5)
        .fromTo(".aperture",
          { clipPath: () => { const d = document.querySelector(".letter-d")!.getBoundingClientRect(); return `circle(0% at ${((d.left + d.width / 2) / window.innerWidth) * 100}% ${((d.top + d.height / 2) / window.innerHeight) * 100}%)`; }, opacity: 1 },
          { clipPath: () => { const d = document.querySelector(".letter-d")!.getBoundingClientRect(); return `circle(95% at ${((d.left + d.width / 2) / window.innerWidth) * 100}% ${((d.top + d.height / 2) / window.innerHeight) * 100}%)`; }, duration: 1.0, ease: "sine.inOut" }, 1.5)
        .fromTo(".aperture-inner", { scale: 0.92, opacity: 0.4 }, { scale: 1, opacity: 1, duration: 1.0, ease: "sine.inOut" }, 1.5)
        .to(".letter-d", { opacity: 0, duration: 0.7, ease: "sine.inOut" }, 1.6)
        .to(".portal-orb", { opacity: 0, duration: 0.35, ease: "none" }, 2.3);
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((el) => {
        gsap.fromTo(el, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } });
      });
    }, root);
    return () => { if (springTick) gsap.ticker.remove(springTick); (window as unknown as { __springCleanup?: () => void }).__springCleanup?.(); ctx.revert(); cancelAnimationFrame(raf); lenis?.destroy(); window.removeEventListener("scroll", onScroll); };
  }, []);

  const go = (id: string) => { setMenu(false); document.querySelector(id)?.scrollIntoView({ behavior: "smooth" }); };

  return (
    <div ref={root} className="relative">
      {desktop && <SplashCursor colors={["#3b82f6"]} rainbow={false} intensity={0.32} size={0.42} force={0.55} swirl={1.4} trail={0.55} momentum={0.7} shading={0.35} glow={0.07} quality="medium" zIndex={90} style={{}} />}
      {/* HUD */}
      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-4 py-3 sm:px-8">
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="glass flex items-center gap-2 rounded-full py-1 pl-1 pr-4 backdrop-blur-md">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <span className="relative block h-10 w-10 shrink-0">
            <span aria-hidden="true" className="logo-orbit absolute inset-0 rounded-full border border-dashed border-sky-300/70"><span className="logo-dot absolute -top-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-sky-300" /></span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/sahed-avatar.jpg" alt="Sahed" className="absolute inset-[3px] h-[34px] w-[34px] rounded-full object-cover" />
          </span>
          <span className="logo-word font-grotesk text-sm font-bold tracking-wide" aria-label="SAHED.">{"SAHED.".split("").map((c, i) => <span key={i} className="logo-letter inline-block">{c}</span>)}</span>
        </button>
        <button onClick={() => setMenu(true)} className="glass rounded-full px-5 py-2.5 font-grotesk text-sm backdrop-blur-md">Menu ☰</button>
      </header>
      {menu && (
        <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-2 bg-[#070b12]/95">
          <button onClick={() => setMenu(false)} className="absolute right-6 top-5 text-3xl">×</button>
          {[["About", "#about"], ["Courses", "#courses"], ["Work", "#work"], ["Journey", "#journey"], ["Certificates", "#certificates"], ["Students", "#students"], ["Contact", "#contact"]].map(([l, id]) => (
            <button key={id} onClick={() => go(id)} className="font-display py-2 text-4xl hover:text-sky-300 sm:text-5xl">{l}</button>
          ))}
          <p className="mt-8 text-sky-200/70">ツ Şªн६đ</p>
        </div>
      )}

      {/* HERO */}
      <section className="hero relative h-[100svh] overflow-hidden">
        <div className="hero-photo absolute inset-0">
          <div className="hero-stars absolute inset-0 bg-[radial-gradient(1100px_600px_at_18%_20%,rgba(56,189,248,.16),transparent_60%),radial-gradient(900px_700px_at_85%_85%,rgba(37,99,235,.18),transparent_60%),linear-gradient(180deg,#0a1420,#070b12)]" />
          <div className="absolute bottom-0 right-0 top-[4%] hidden w-[50%] sm:block lg:w-[50%] ">
            {desktop && <DitherVeil src="/images/sahed-cutout.webp" fit="contain" pattern="floyd" pixelSize={2} inkColor="#0a1420" paperColor="#e8f4ff" revealRadius={240} softness={0.6} linger={1.2} palette="duotone" levels={3} contrast={1.3} brightness={0.03} rimColor="#7dd3fc" rim={0.35} clickBurst />}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/sahed-cutout.webp" alt="Md Golam Rosul Khan" className="absolute bottom-0 right-0 top-[7%] h-[93%] w-full object-contain object-bottom opacity-90 sm:hidden" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070b12] via-[#070b12]/40 to-transparent sm:via-[#070b12]/25" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070b12] via-transparent to-[#070b12]/35" />
        </div>
        <p className="hero-sub absolute left-4 top-[19%] z-10 font-grotesk text-[11px] uppercase leading-loose tracking-[0.45em] text-sky-300 sm:left-8 sm:top-[20%] sm:text-sm lg:left-12">Md Golam Rosul Khan<br />Bogura, Bangladesh</p>
        <p className="absolute right-3 top-1/2 hidden -translate-y-1/2 rotate-90 font-grotesk text-xs tracking-[0.6em] text-sky-200/50 md:block">TRAINER</p>
        <div className="pointer-events-none relative z-10 flex h-full w-full flex-col justify-center px-4 sm:px-8 lg:px-12">
          <h1 className="hero-name font-display origin-left leading-[0.92] tracking-[-0.02em]" aria-label="SAHED">
            <span className="letter-sahe inline-block"><span className="spring-letter inline-block">S</span></span><span className="letter-sahe inline-block"><span className="spring-letter inline-block">A</span></span>
            <span className="letter-sahe outline-text inline-block"><span className="spring-letter inline-block">H</span></span><span className="letter-sahe outline-text inline-block"><span className="spring-letter inline-block">E</span></span>
            <span className="letter-d outline-text inline-block"><span className="spring-letter inline-block">D</span></span>
          </h1>
          <div className="hero-sub mt-3 max-w-xl">
            <p className="text-lg text-sky-100/90 sm:text-xl">IT Trainer — Web Design &amp; Development, IT Support, Digital Marketing.</p>
            <p className="font-serif-i mt-1 text-sky-200/80">200+ students trained, learning by doing.</p>
          </div>
          <div className="hero-cta pointer-events-auto mt-6 flex w-fit flex-wrap gap-3">
            <button onClick={() => go("#courses")} className="rounded-full bg-sky-300 px-5 py-3.5 font-grotesk font-bold text-[#071018] sm:px-7">See my courses</button>
            <a href={WA} target="_blank" rel="noreferrer" className="glass rounded-full px-5 py-3.5 font-grotesk sm:px-7">Message on WhatsApp</a>
          </div>
        </div>
        <div aria-hidden="true" className="portal-orb pointer-events-none absolute z-[6] opacity-0"><span className="portal-ring portal-ring-a" /><span className="portal-ring portal-ring-b" /><span className="portal-core" /></div>
        <div className="aperture pointer-events-none absolute inset-0 z-[5] overflow-hidden bg-[radial-gradient(900px_600px_at_50%_40%,rgba(56,189,248,.18),transparent_60%),linear-gradient(180deg,#0a1420,#070b12)] opacity-0" style={{ clipPath: "circle(0% at 50% 50%)" }}>
          <div className="aperture-inner flex h-full flex-col items-center justify-center px-6 text-center">
            <p className="font-grotesk text-xs uppercase tracking-[0.35em] text-sky-300">■ 01 — About</p>
            <p className="mt-4 max-w-3xl text-4xl font-bold leading-tight sm:text-6xl">I teach people to <span className="font-serif-i text-sky-300">build</span> with computers — patiently, practically.</p>
          </div>
        </div>
        <p className="absolute bottom-4 right-6 z-10 font-grotesk text-[11px] tracking-[0.4em] text-sky-200/60">SCROLL ↓</p>
      </section>

      {/* SKILLS MARQUEE */}
      <div className="marquee" aria-label="Skills"><div className="marquee-track"><div className="marquee-row"><span className="marquee-item">Web Design <span className="text-sky-300">✦</span></span><span className="marquee-item">HTML <span className="text-sky-300">✦</span></span><span className="marquee-item">CSS <span className="text-sky-300">✦</span></span><span className="marquee-item">JavaScript <span className="text-sky-300">✦</span></span><span className="marquee-item">IT Support <span className="text-sky-300">✦</span></span><span className="marquee-item">Networking <span className="text-sky-300">✦</span></span><span className="marquee-item">Digital Marketing <span className="text-sky-300">✦</span></span><span className="marquee-item">SEO <span className="text-sky-300">✦</span></span><span className="marquee-item">WordPress <span className="text-sky-300">✦</span></span><span className="marquee-item">Troubleshooting <span className="text-sky-300">✦</span></span><span className="marquee-item">Live Projects <span className="text-sky-300">✦</span></span><span className="marquee-item">Hands-on Training <span className="text-sky-300">✦</span></span></div><div className="marquee-row" aria-hidden="true"><span className="marquee-item">Web Design <span className="text-sky-300">✦</span></span><span className="marquee-item">HTML <span className="text-sky-300">✦</span></span><span className="marquee-item">CSS <span className="text-sky-300">✦</span></span><span className="marquee-item">JavaScript <span className="text-sky-300">✦</span></span><span className="marquee-item">IT Support <span className="text-sky-300">✦</span></span><span className="marquee-item">Networking <span className="text-sky-300">✦</span></span><span className="marquee-item">Digital Marketing <span className="text-sky-300">✦</span></span><span className="marquee-item">SEO <span className="text-sky-300">✦</span></span><span className="marquee-item">WordPress <span className="text-sky-300">✦</span></span><span className="marquee-item">Troubleshooting <span className="text-sky-300">✦</span></span><span className="marquee-item">Live Projects <span className="text-sky-300">✦</span></span><span className="marquee-item">Hands-on Training <span className="text-sky-300">✦</span></span></div></div></div>

      {/* ABOUT */}
      <section id="about" className="relative mx-auto max-w-6xl px-5 py-24 sm:px-10">
        <p className="reveal font-grotesk text-xs uppercase tracking-[0.35em] text-sky-300">■ 01 — About</p>
        <h2 className="reveal mt-4 text-4xl font-bold leading-tight sm:text-6xl">I teach people to <span className="font-serif-i text-sky-300">build</span> with computers — patiently, practically.</h2>
        <div className="mt-10 grid gap-10 md:grid-cols-[1.4fr_1fr]">
          <div className="reveal space-y-4 text-sky-100/85">
            <p>Quick learner, curious, patient teacher and problem-solver. MSc in Mathematics (National University, 2022–2023); BSc (Hons) in Mathematics, Govt. Azizul Haque College, Bogura, 2021.</p>
            <div className="flex flex-wrap gap-2">{["Quick learner", "Loves learning", "Curious", "Patient teacher", "Problem-solver"].map((t) => <span key={t} className="glass rounded-full px-4 py-1.5 text-sm">{t}</span>)}</div>
          </div>
          <figure className="reveal relative mx-auto w-full max-w-md overflow-hidden rounded-3xl border border-sky-200/15">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/training/with-student.jpg" alt="Sahed mentoring a student in class" className="aspect-[4/3] w-full object-cover" />
            <figcaption className="absolute bottom-3 left-3 glass rounded-full px-4 py-1.5 text-xs">Mentoring in class</figcaption>
          </figure>
        </div>
      </section>

      {/* COURSES */}
      <section id="courses" className="relative overflow-hidden py-24">{desktop && <SectionBg color="#38bdf8" secondary="#2563eb" />}<div className="relative mx-auto max-w-6xl px-5 sm:px-10">
        <p className="reveal font-grotesk text-xs uppercase tracking-[0.35em] text-sky-300">■ 02 — What I teach</p>
        <h2 className="reveal mt-4 text-4xl font-bold sm:text-6xl">Courses</h2>
        <div className="mt-10">
          {courses.map(([n, title, desc, tags]) => (
            <div key={n} className="reveal hairline grid gap-3 border-t py-8 md:grid-cols-[90px_1fr_1.2fr] md:items-center">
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
      <section id="work" className="relative overflow-hidden py-24">{desktop && <SectionBg color="#fb923c" secondary="#9a3412" />}<div className="relative mx-auto max-w-6xl px-5 sm:px-10">
        <p className="reveal font-grotesk text-xs uppercase tracking-[0.35em] text-sky-300">■ 03 — Work</p>
        <h2 className="reveal mt-4 text-4xl font-bold sm:text-6xl">Bogura Helpline</h2>
        <div className="mt-10 grid items-center gap-10 md:grid-cols-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/work/bogura-helpline-home.jpg" alt="Bogura Helpline website" className="reveal w-full rounded-3xl border border-sky-200/15" />
          <div className="reveal space-y-4 text-sky-100/85">
            <p>33 digital services for local people — job applications, land services, admissions and more — at <a className="text-sky-300 underline" href="https://bogurahelpline.cv" target="_blank" rel="noreferrer">bogurahelpline.cv</a>.</p>
            <ul className="space-y-2">{["DEO toolkit / Chrome extension", "Math animation series for class 6–7", "RouterSync Android app"].map((w) => <li key={w} className="glass rounded-2xl px-5 py-3">{w}</li>)}</ul>
          </div>
        </div>
      </div>
      </section>

      {/* JOURNEY */}
      <section id="journey" className="relative overflow-hidden py-24">
        {desktop && <div className="absolute inset-0 opacity-50"><GhostFibers glowColor="#38bdf8" layers={3} threads={56} fiberStyle="dots" hoverEffect="focus" mouseInteraction lineColor="#bfe6ff" secondaryColor="#2563eb" /></div>}
        <div className="relative mx-auto max-w-6xl px-5 sm:px-10">
          <p className="reveal font-grotesk text-xs uppercase tracking-[0.35em] text-sky-300">■ 04 — Journey</p>
          <h2 className="reveal mt-4 text-4xl font-bold sm:text-6xl">The road so far</h2>
          <div className="mt-12 space-y-5">
            {journey.map(([y, t, d], i) => (
              <div key={t} className="reveal glass rounded-3xl p-6 sm:p-8">
                <p className="font-grotesk text-xs text-sky-300">FILE 00{i + 1} · ● LOGGED · {y}</p>
                <h3 className="mt-2 text-2xl font-bold">{t}</h3><p className="mt-1 text-sky-100/80">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CERTIFICATES */}
      <section id="certificates" className="relative overflow-hidden py-24">{desktop && <SectionBg color="#c4b5fd" secondary="#6d28d9" />}<div className="relative mx-auto max-w-6xl px-5 sm:px-10">
        <p className="reveal font-grotesk text-xs uppercase tracking-[0.35em] text-sky-300">■ 05 — Certificates &amp; Achievements · NSDA Level-3 ×3</p>
        <h2 className="reveal mt-4 text-4xl font-bold sm:text-6xl">Certified, three times over</h2>
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {certs.map(([src, label]) => (
            <figure key={src} className="reveal">
              <HoloCard image={src} alt={label} preset="bursts" intensity={0.7} edgeSparkle={0.6} glare={0.4} tiltMax={12} radius={16} width={340} idle />
              <figcaption className="mt-3 text-sm text-sky-100/75">{label}</figcaption>
            </figure>
          ))}
        </div>
      </div>
      </section>

      {/* STUDENTS */}
      <section id="students" className="relative overflow-hidden py-24">{desktop && <SectionBg color="#2dd4bf" secondary="#0f766e" />}<div className="relative mx-auto max-w-6xl px-5 sm:px-10">
        <p className="reveal font-grotesk text-xs uppercase tracking-[0.35em] text-sky-300">■ 06 — My students</p>
        <h2 className="reveal mt-4 text-4xl font-bold sm:text-6xl">Learning by doing</h2>
        <div className="reveal relative mt-10 h-[340px] overflow-hidden rounded-3xl sm:h-[420px]">
          {desktop && webgl ? <FlexCarousel items={training} preset="liquid" captions focusOnClick gap={12} /> : (
            <div className="flex h-full snap-x snap-mandatory gap-3 overflow-x-auto">
              {training.map((t) => /* eslint-disable-next-line @next/next/no-img-element */ <img key={t.src} src={t.src} alt={t.alt} className="h-full w-[82%] shrink-0 snap-center rounded-3xl object-cover" />)}
            </div>
          )}
        </div>
        <p className="mt-4 text-sm text-sky-100/60">Real class moments — hover or tap a panel.</p>
      </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="relative overflow-hidden py-24">{desktop && <SectionBg color="#60a5fa" secondary="#1d4ed8" />}<div className="relative mx-auto max-w-6xl px-5 sm:px-10">
        <p className="reveal font-grotesk text-xs uppercase tracking-[0.35em] text-sky-300">■ 07 — Contact</p>
        <h2 className="reveal font-display mt-4 text-5xl sm:text-7xl">LET&apos;S TALK</h2>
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

      <footer className="hairline border-t px-5 py-14 text-center sm:px-10">
        {/* CrystalizedBall with Sahed's photo inside — face stays clear,
            no letter/text over eyes or nose; caption sits below the orb. */}
        <div className="reveal relative mx-auto h-72 w-72 overflow-hidden rounded-full border border-sky-200/35 shadow-[inset_0_0_70px_rgba(191,230,255,.28),0_0_55px_rgba(59,130,246,.35)] sm:h-80 sm:w-80">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/sahed-bust.png" alt="Md Golam Rosul Khan"
            className="absolute bottom-[4%] left-1/2 h-[86%] w-auto -translate-x-1/2 object-contain drop-shadow-[0_0_45px_rgba(125,211,252,.45)] [mask-image:linear-gradient(to_bottom,black_82%,transparent)]" />
          {desktop ? (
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
        <p className="font-display mt-8 text-3xl sm:text-5xl">Learn it. Build it. Launch it.</p>
        <p className="mt-4 text-sky-100/60">ツ Şªн६đ · Md Golam Rosul Khan · Bogura</p>
      </footer>

      <a href={WA} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-sky-400 text-2xl text-[#071018] shadow-lg">✆</a>
      {top && <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Back to top" className="glass fixed bottom-24 right-6 z-50 flex h-11 w-11 items-center justify-center rounded-full backdrop-blur-md">↑</button>}
    </div>
  );
}
