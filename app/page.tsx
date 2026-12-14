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
const TargetCursor = dynamic(() => import("@/components/reactbits/TargetCursor"), { ssr: false });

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
// KPR-style world gates: a mission card flips open between sections,
// a new planet world rises behind it (mountains first, then the title).
const gates: Record<string, { file: string; planet: string; title: string; sky: string; glow: string }> = {
  courses: { file: "FILE 02", planet: "VENUS", title: "What I teach", sky: "linear-gradient(180deg,#1a1206,#3a2410 55%,#0a0d14)", glow: "#fbbf24" },
  work: { file: "FILE 03", planet: "MARS", title: "Work that serves", sky: "linear-gradient(180deg,#180806,#431a10 55%,#0a0d14)", glow: "#fb923c" },
  journey: { file: "FILE 04", planet: "JUPITER", title: "The road so far", sky: "linear-gradient(180deg,#14100a,#3d2c18 55%,#0a0d14)", glow: "#fcd34d" },
  certificates: { file: "FILE 05", planet: "SATURN", title: "Certified, three times over", sky: "linear-gradient(180deg,#100e18,#2e2a4a 55%,#0a0d14)", glow: "#c4b5fd" },
  students: { file: "FILE 06", planet: "URANUS", title: "Learning by doing", sky: "linear-gradient(180deg,#04161a,#0d3a42 55%,#0a0d14)", glow: "#2dd4bf" },
  contact: { file: "FILE 07", planet: "NEPTUNE", title: "Let's talk", sky: "linear-gradient(180deg,#050a1e,#12275e 55%,#0a0d14)", glow: "#60a5fa" },
};

function WorldGate({ id }: { id: keyof typeof gates }) {
  const g = gates[id];
  return (
    <div className="world-gate relative flex h-[72svh] items-center justify-center overflow-hidden" aria-hidden="true">
      <div className="gate-sky absolute inset-0 opacity-0" style={{ background: g.sky }} />
      <div className="gate-planet absolute left-1/2 top-[16%] h-28 w-28 -translate-x-1/2 rounded-full opacity-0 sm:h-36 sm:w-36"
        style={{ background: `radial-gradient(circle at 35% 32%, #ffffffcc, ${g.glow} 42%, #0a0d14 78%)`, boxShadow: `0 0 80px ${g.glow}66` }} />
      <svg className="gate-mountains-back absolute bottom-0 left-0 h-[46%] w-full opacity-60" viewBox="0 0 1440 320" preserveAspectRatio="none">
        <polygon fill="#101a2a" points="0,320 0,210 180,120 340,200 520,80 700,190 880,100 1060,205 1240,130 1440,220 1440,320" />
      </svg>
      <svg className="gate-mountains absolute bottom-0 left-0 h-[36%] w-full" viewBox="0 0 1440 320" preserveAspectRatio="none">
        <polygon fill="#070b12" points="0,320 0,250 220,150 420,240 640,120 860,235 1080,145 1280,240 1440,180 1440,320" />
      </svg>
      <div className="gate-card glass relative z-10 mx-5 w-full max-w-2xl rounded-[28px] px-7 py-10 text-center sm:px-12"
        style={{ transformStyle: "preserve-3d", boxShadow: `0 30px 90px -30px ${g.glow}88` }}>
        <p className="font-grotesk text-[11px] uppercase tracking-[0.45em]" style={{ color: g.glow }}>■ {g.file} · {g.planet}</p>
        <p className="gate-title font-display mt-4 text-4xl leading-tight sm:text-6xl">{g.title}</p>
        <p className="mt-4 font-grotesk text-[11px] uppercase tracking-[0.4em] text-sky-100/50">Scroll — entering next world ↓</p>
      </div>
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
  const [sent, setSent] = useState(false);
  const [top, setTop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px) and (pointer: fine)");
    setDesktop(mq.matches);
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
    // Spring-wave name letters: idle wave + mouse-velocity impulse, elastic settle.
    // Runs on inner spans so the scroll timeline (outer spans) never fights it.
    let springTick: (() => void) | null = null;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const letters = gsap.utils.toArray<HTMLElement>(".spring-letter, .logo-letter");
      const state = letters.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }));
      let pmx = 0, pmy = 0, t0 = performance.now();
      const onMove = (e: PointerEvent) => {
        const vx = e.clientX - pmx, vy = e.clientY - pmy; pmx = e.clientX; pmy = e.clientY;
        letters.forEach((el, i) => { const r = el.getBoundingClientRect();
          const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
          const f = Math.max(0, 1 - d / 420);
          state[i].vx += vx * 0.028 * f; state[i].vy += vy * 0.028 * f; });
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      springTick = () => {
        const t = (performance.now() - t0) / 1000;
        letters.forEach((el, i) => { const st = state[i];
          st.vx += -st.x * 0.055; st.vy += -st.y * 0.055; st.vx *= 0.86; st.vy *= 0.86;
          st.x += st.vx; st.y += st.vy;
          const wave = Math.sin(t * 2.1 + i * 0.85) * (el.classList.contains("logo-letter") ? 1.6 : 5);
          el.style.transform = `translate(${st.x.toFixed(2)}px,${(st.y + wave).toFixed(2)}px) rotate(${(st.x * 0.14).toFixed(2)}deg)`;
        });
      };
      gsap.ticker.add(springTick);
      (window as unknown as { __springCleanup?: () => void }).__springCleanup = () => window.removeEventListener("pointermove", onMove);
    }
    const ctx = gsap.context(() => {
      // Sadid-style pinned hero: photo fades, SAHE splits away, D -> O ring, aperture opens
      const tl = gsap.timeline({
        scrollTrigger: { trigger: ".hero", start: "top top", end: "+=160%", pin: true, scrub: 0.85, anticipatePin: 1 },
      });
      tl.to(".hero-photo", { opacity: 0.08, scale: 1.05, filter: "blur(6px)", duration: 1, ease: "none" }, 0)
        .to(".hero-sub", { opacity: 0, y: -30, duration: 0.5, ease: "none" }, 0)
        .to(".hero-cta", { opacity: 0, y: 30, duration: 0.5, ease: "none" }, 0)
        .to(".letter-sahe", { x: () => -window.innerWidth * 0.45, opacity: 0, rotate: -6, stagger: 0.06, duration: 1, ease: "power1.in" }, 0.3)
        .to(".letter-d", {
          x: () => { const d = document.querySelector(".letter-d")!.getBoundingClientRect(); return window.innerWidth / 2 - (d.left + d.width / 2); },
          y: () => { const d = document.querySelector(".letter-d")!.getBoundingClientRect(); return window.innerHeight / 2 - (d.top + d.height / 2); },
          scale: 1.2, duration: 1, ease: "sine.inOut",
        }, 0.3)
        // D itself morphs into O: identical segment counts, symmetric control points
        .to(".d-outer", { attr: { d: "M50,5 C75,5 92,22 92,50 C92,78 75,95 50,95 C25,95 8,78 8,50 C8,22 25,5 50,5 Z" }, duration: 0.7, ease: "sine.inOut" }, 1.2)
        .to(".d-inner", { attr: { d: "M50,28 C63,28 72,37 72,50 C72,63 63,72 50,72 C37,72 28,63 28,50 C28,37 37,28 50,28 Z" }, duration: 0.7, ease: "sine.inOut" }, 1.2)
        // Ring grows while the next section (About) is already visible inside it
        .fromTo(".aperture", { clipPath: "circle(0% at 50% 50%)", opacity: 1 }, { clipPath: "circle(82% at 50% 50%)", duration: 1.05, ease: "sine.inOut" }, 1.75)
        .fromTo(".aperture-inner", { scale: 0.9, opacity: 0.4 }, { scale: 1, opacity: 1, duration: 1.05, ease: "sine.inOut" }, 1.75)
        .to(".d-inner", { opacity: 0, duration: 0.4, ease: "none" }, 1.75)
        .to(".letter-d", { scale: 8, duration: 1.05, ease: "sine.inOut" }, 1.75)
        .to(".letter-d", { opacity: 0, duration: 0.3, ease: "none" }, 2.55);
      // KPR card-flip world transitions: card flips open, world rises, title lands.
      // Transform/opacity only, scrubbed both ways, no pin (mobile stays smooth).
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.utils.toArray<HTMLElement>(".world-gate").forEach((gate) => {
          const q = gsap.utils.selector(gate);
          gsap.set(gate, { perspective: 1200 });
          const gtl = gsap.timeline({
            scrollTrigger: { trigger: gate, start: "top 92%", end: "bottom 45%", scrub: 0.5 },
          });
          gtl.fromTo(q(".gate-sky"), { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "none" }, 0)
            .fromTo(q(".gate-card"),
              { rotateX: -78, y: 90, scale: 0.9, opacity: 0, transformOrigin: "50% 100%" },
              { rotateX: 0, y: 0, scale: 1, opacity: 1, duration: 0.55, ease: "power2.out" }, 0.05)
            .fromTo(q(".gate-mountains-back"), { yPercent: 55 }, { yPercent: 0, duration: 0.6, ease: "power1.out" }, 0.15)
            .fromTo(q(".gate-mountains"), { yPercent: 70 }, { yPercent: 0, duration: 0.6, ease: "power1.out" }, 0.2)
            .fromTo(q(".gate-planet"), { opacity: 0, y: 70, scale: 0.8 }, { opacity: 0.95, y: 0, scale: 1, duration: 0.5, ease: "power1.out" }, 0.25)
            .fromTo(q(".gate-title"), { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: "power2.out" }, 0.45)
            // leaving: card flips away upward as the section world takes over
            .to(q(".gate-card"), { rotateX: 62, y: -80, scale: 0.94, opacity: 0, transformOrigin: "50% 0%", duration: 0.3, ease: "power2.in" }, 0.85)
            .to(q(".gate-sky"), { opacity: 0.25, duration: 0.3, ease: "none" }, 0.85);
        });
      }
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((el) => {
        gsap.fromTo(el, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } });
      });
    }, root);
    return () => { if (springTick) gsap.ticker.remove(springTick); (window as unknown as { __springCleanup?: () => void }).__springCleanup?.(); ctx.revert(); cancelAnimationFrame(raf); lenis?.destroy(); window.removeEventListener("scroll", onScroll); };
  }, []);

  const go = (id: string) => { setMenu(false); document.querySelector(id)?.scrollIntoView({ behavior: "smooth" }); };

  return (
    <div ref={root} className="relative">
      {desktop && <TargetCursor />}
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
          <div className="absolute bottom-0 right-[-4%] top-[9%] hidden w-[54%] sm:block lg:w-[52%] [mask-image:linear-gradient(to_right,transparent,black_14%)]">
            {desktop && <DitherVeil src="/images/sahed-full.jpg" fit="contain" pattern="floyd" pixelSize={2} inkColor="#0a1420" paperColor="#e8f4ff" revealRadius={240} softness={0.6} linger={1.2} palette="duotone" levels={3} contrast={1.08} rimColor="#7dd3fc" rim={0.35} clickBurst />}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/sahed-full.jpg" alt="Md Golam Rosul Khan" className="absolute bottom-0 right-0 top-[7%] h-[93%] w-full object-cover object-[50%_12%] opacity-70 [mask-image:linear-gradient(to_bottom,black_88%,transparent)] sm:hidden" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070b12] via-[#070b12]/40 to-transparent sm:via-[#070b12]/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070b12] via-transparent to-[#070b12]/35" />
        </div>
        <p className="hero-sub absolute left-4 top-[19%] z-10 font-grotesk text-[11px] uppercase leading-loose tracking-[0.45em] text-sky-300 sm:left-8 sm:top-[20%] sm:text-sm lg:left-12">Md Golam Rosul Khan<br />Bogura, Bangladesh</p>
        <p className="absolute right-3 top-1/2 hidden -translate-y-1/2 rotate-90 font-grotesk text-xs tracking-[0.6em] text-sky-200/50 md:block">TRAINER</p>
        <div className="relative z-10 flex h-full w-full flex-col justify-end px-4 pb-14 sm:px-8 lg:px-12">
          <h1 className="hero-name font-display w-full origin-left leading-[0.92] tracking-[-0.02em] lg:scale-x-[1.14]" aria-label="SAHED">
            <span className="letter-sahe inline-block"><span className="spring-letter inline-block">S</span></span><span className="letter-sahe inline-block"><span className="spring-letter inline-block">A</span></span>
            <span className="letter-sahe outline-text inline-block"><span className="spring-letter inline-block">H</span></span><span className="letter-sahe outline-text inline-block"><span className="spring-letter inline-block">E</span></span>
            <span className="letter-d inline-block align-baseline" role="img" aria-label="D"><svg viewBox="0 0 100 100" className="block h-[0.94em] w-[0.82em] translate-y-[0.07em]" fill="rgba(191,230,255,0.07)" stroke="#bfe6ff" strokeWidth="3.2"><path className="d-outer" d="M50,5 C75,5 92,22 92,50 C92,78 75,95 50,95 C38,95 26,95 18,92 C14,62 14,38 18,8 C26,5 38,5 50,5 Z" /><path className="d-inner" d="M50,28 C63,28 72,37 72,50 C72,63 63,72 50,72 C44,72 39,72 36,71 C34,56 34,44 36,29 C39,28 44,28 50,28 Z" /></svg></span>
          </h1>
          <div className="hero-sub mt-3 max-w-xl">
            <p className="text-lg text-sky-100/90 sm:text-xl">IT Trainer — Web Design &amp; Development, IT Support, Digital Marketing.</p>
            <p className="font-serif-i mt-1 text-sky-200/80">200+ students trained, learning by doing.</p>
          </div>
          <div className="hero-cta mt-6 flex flex-wrap gap-3">
            <button onClick={() => go("#courses")} className="rounded-full bg-sky-300 px-7 py-3.5 font-grotesk font-bold text-[#071018]">See my courses</button>
            <a href={WA} target="_blank" rel="noreferrer" className="glass rounded-full px-7 py-3.5 font-grotesk">Message on WhatsApp</a>
          </div>
        </div>
        <div className="aperture pointer-events-none absolute inset-0 z-[5] overflow-hidden bg-[radial-gradient(900px_600px_at_50%_40%,rgba(56,189,248,.18),transparent_60%),linear-gradient(180deg,#0a1420,#070b12)] opacity-0" style={{ clipPath: "circle(0% at 50% 50%)" }}>
          <div className="aperture-inner flex h-full flex-col items-center justify-center px-6 text-center">
            <p className="font-grotesk text-xs uppercase tracking-[0.35em] text-sky-300">■ 01 — About</p>
            <p className="mt-4 max-w-3xl text-4xl font-bold leading-tight sm:text-6xl">I teach people to <span className="font-serif-i text-sky-300">build</span> with computers — patiently, practically.</p>
          </div>
        </div>
        <p className="absolute bottom-4 right-6 z-10 font-grotesk text-[11px] tracking-[0.4em] text-sky-200/60">SCROLL ↓</p>
      </section>

      {/* ABOUT */}
      <section id="about" className="relative mx-auto max-w-6xl px-5 py-24 sm:px-10">
        <p className="reveal font-grotesk text-xs uppercase tracking-[0.35em] text-sky-300">■ 01 — About</p>
        <h2 className="reveal mt-4 text-4xl font-bold leading-tight sm:text-6xl">I teach people to <span className="font-serif-i text-sky-300">build</span> with computers — patiently, practically.</h2>
        <div className="mt-10 grid gap-10 md:grid-cols-[1.4fr_1fr]">
          <div className="reveal space-y-4 text-sky-100/85">
            <p>Quick learner, curious, patient teacher and problem-solver. MSc in Mathematics (National University, 2022–2023); BSc (Hons) in Mathematics, Govt. Azizul Haque College, Bogura, 2021.</p>
            <div className="flex flex-wrap gap-2">{["Quick learner", "Loves learning", "Curious", "Patient teacher", "Problem-solver"].map((t) => <span key={t} className="glass rounded-full px-4 py-1.5 text-sm">{t}</span>)}</div>
          </div>
          <div className="reveal relative mx-auto h-64 w-64">
            {desktop ? <CrystalizedBall preset="frost" color="#BFE6FF" interactive hoverStrength={0.7} glow={0.6} sparks={0.2} particleCount={6000} /> :
              // eslint-disable-next-line @next/next/no-img-element
              <img src="/images/training/with-student.jpg" alt="Sahed with a student" className="h-full w-full rounded-3xl object-cover" />}
          </div>
        </div>
      </section>

      <WorldGate id="courses" />
      {/* COURSES */}
      <section id="courses" className="mx-auto max-w-6xl px-5 py-24 sm:px-10">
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
      </section>

      <WorldGate id="work" />
      {/* WORK */}
      <section id="work" className="mx-auto max-w-6xl px-5 py-24 sm:px-10">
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
      </section>

      <WorldGate id="journey" />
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

      <WorldGate id="certificates" />
      {/* CERTIFICATES */}
      <section id="certificates" className="mx-auto max-w-6xl px-5 py-24 sm:px-10">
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
      </section>

      <WorldGate id="students" />
      {/* STUDENTS */}
      <section id="students" className="mx-auto max-w-6xl px-5 py-24 sm:px-10">
        <p className="reveal font-grotesk text-xs uppercase tracking-[0.35em] text-sky-300">■ 06 — My students</p>
        <h2 className="reveal mt-4 text-4xl font-bold sm:text-6xl">Learning by doing</h2>
        <div className="reveal relative mt-10 h-[420px] overflow-hidden rounded-3xl">
          <div className="absolute inset-0 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {training.map((t) => /* eslint-disable-next-line @next/next/no-img-element */ <img key={t.src} src={t.src} alt={t.alt} className="h-full w-full object-cover" />)}
          </div>
          {desktop && <div className="absolute inset-0"><FlexCarousel items={training} preset="liquid" captions focusOnClick gap={12} /></div>}
        </div>
        <p className="mt-4 text-sm text-sky-100/60">Real class moments — hover or tap a panel.</p>
      </section>

      <WorldGate id="contact" />
      {/* CONTACT */}
      <section id="contact" className="mx-auto max-w-6xl px-5 py-24 sm:px-10">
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
      </section>

      <footer className="hairline border-t px-5 py-14 text-center sm:px-10">
        {/* CrystalizedBall with Sahed's photo inside — face stays clear,
            no letter/text over eyes or nose; caption sits below the orb. */}
        <div className="reveal relative mx-auto h-72 w-72 sm:h-80 sm:w-80">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/sahed-avatar.jpg" alt="Md Golam Rosul Khan"
            className="absolute left-1/2 top-1/2 h-[68%] w-[68%] -translate-x-1/2 -translate-y-1/2 rounded-full object-cover object-[50%_38%] shadow-[0_0_70px_rgba(125,211,252,.35)]" />
          {desktop ? (
            <div className="absolute inset-0 opacity-70">
              <CrystalizedBall preset="frost" color="#BFE6FF" size={0.92} crackle={0.18} fill={0.35}
                interactive hoverStrength={0.6} strands={3} flares={0.2} glow={0.55} sparks={0.15}
                particleCount={7000} motion="fall" particleShape="round" depth={0.7} sway={0.35}
                twinkle={0.35} haze={0.25} dustSpeed={0.6} intro />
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
