"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

const DitherVeil = dynamic(() => import("@/components/reactbits/DitherVeil"), { ssr: false });
const GhostFibers = dynamic(() => import("@/components/reactbits/GhostFibers"), { ssr: false });
const FlexCarousel = dynamic(() => import("@/components/reactbits/FlexCarousel"), { ssr: false });
const HoloCard = dynamic(() => import("@/components/reactbits/HoloCard"), { ssr: false });
const CrystalizedBall = dynamic(() => import("@/components/reactbits/CrystalizedBall"), { ssr: false });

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
    const ctx = gsap.context(() => {
      // Sadid-style pinned hero: photo fades, SAHE splits away, D -> O ring, aperture opens
      const tl = gsap.timeline({
        scrollTrigger: { trigger: ".hero", start: "top top", end: "+=160%", pin: true, scrub: 0.6, anticipatePin: 1 },
      });
      tl.to(".hero-photo", { opacity: 0.08, scale: 1.06, filter: "blur(6px)", duration: 1, ease: "none" }, 0)
        .to(".hero-sub", { opacity: 0, y: -30, duration: 0.5, ease: "none" }, 0)
        .to(".hero-cta", { opacity: 0, y: 30, duration: 0.5, ease: "none" }, 0)
        .to(".letter-sahe", { x: () => -window.innerWidth * 0.45, opacity: 0, rotate: -6, stagger: 0.06, duration: 1, ease: "power1.in" }, 0.35)
        .to(".letter-d", {
          x: () => { const d = document.querySelector(".letter-d")!.getBoundingClientRect(); return window.innerWidth / 2 - (d.left + d.width / 2); },
          y: () => { const d = document.querySelector(".letter-d")!.getBoundingClientRect(); return window.innerHeight / 2 - (d.top + d.height / 2); },
          scale: 1.15, duration: 1, ease: "power1.inOut",
        }, 0.35)
        .to(".letter-d", { opacity: 0, scale: 1.5, duration: 0.45, ease: "none" }, 1.35)
        .fromTo(".d-ring", { opacity: 0, scale: 0.55 }, { opacity: 1, scale: 1, duration: 0.45, ease: "none" }, 1.35)
        .to(".d-ring", { scale: 14, opacity: 0, duration: 0.9, ease: "power2.in" }, 1.85)
        .fromTo(".aperture", { clipPath: "circle(0% at 50% 50%)", opacity: 1 }, { clipPath: "circle(85% at 50% 50%)", duration: 0.9, ease: "power2.in" }, 1.85)
        .to(".aperture", { opacity: 0, duration: 0.2 }, 2.75);
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((el) => {
        gsap.fromTo(el, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } });
      });
    }, root);
    return () => { ctx.revert(); cancelAnimationFrame(raf); lenis?.destroy(); window.removeEventListener("scroll", onScroll); };
  }, []);

  const go = (id: string) => { setMenu(false); document.querySelector(id)?.scrollIntoView({ behavior: "smooth" }); };

  return (
    <div ref={root} className="relative">
      {/* HUD */}
      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-4 py-3 sm:px-8">
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="glass flex items-center gap-2 rounded-full py-1 pl-1 pr-4 backdrop-blur-md">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/sahed-avatar.jpg" alt="Sahed" className="h-9 w-9 rounded-full object-cover" />
          <span className="font-grotesk text-sm font-bold tracking-wide">SAHED<span className="text-sky-300">.</span></span>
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
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/sahed-full.jpg" alt="Md Golam Rosul Khan" className="h-full w-full object-cover object-[72%_20%] opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070b12] via-[#070b12]/55 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070b12] via-transparent to-[#070b12]/40" />
          {desktop && (
            <div className="absolute inset-0 opacity-25">
              <DitherVeil src="/images/sahed-full.jpg" pattern="floyd" pixelSize={2} revealRadius={220} softness={0.6} fit="cover" palette="duotone" />
            </div>
          )}
        </div>
        <p className="absolute right-3 top-1/2 hidden -translate-y-1/2 rotate-90 font-grotesk text-xs tracking-[0.6em] text-sky-200/50 md:block">TRAINER</p>
        <div className="relative z-10 flex h-full flex-col justify-end px-5 pb-10 sm:px-10 lg:px-16">
          <p className="hero-sub font-grotesk text-xs uppercase tracking-[0.35em] text-sky-300 sm:text-sm">Md Golam Rosul Khan — Bogura, Bangladesh</p>
          <h1 className="font-display leading-none" style={{ fontSize: "clamp(4.2rem,17vw,15rem)" }} aria-label="SAHED">
            <span className="letter-sahe inline-block">S</span><span className="letter-sahe inline-block">A</span>
            <span className="letter-sahe outline-text inline-block">H</span><span className="letter-sahe outline-text inline-block">E</span>
            <span className="letter-d outline-text inline-block">D</span>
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
        <div className="d-ring pointer-events-none absolute left-1/2 top-1/2 z-20 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full border-[14px] border-sky-100 opacity-0 shadow-[0_0_60px_rgba(125,211,252,.55)]" />
        <div className="aperture pointer-events-none absolute inset-0 z-10 bg-[#0a1420] opacity-0" style={{ clipPath: "circle(0% at 50% 50%)" }} />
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
        <p className="font-display text-3xl sm:text-5xl">Learn it. Build it. Launch it.</p>
        <p className="mt-4 text-sky-100/60">ツ Şªн६đ · Md Golam Rosul Khan · Bogura</p>
      </footer>

      <a href={WA} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-sky-400 text-2xl text-[#071018] shadow-lg">✆</a>
      {top && <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Back to top" className="glass fixed bottom-24 right-6 z-50 flex h-11 w-11 items-center justify-center rounded-full backdrop-blur-md">↑</button>}
    </div>
  );
}
