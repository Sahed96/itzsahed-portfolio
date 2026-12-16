"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Light Three.js hero layer (Sahed 2026-12-16):
 * - star/particle depth field with mouse parallax (desktop)
 * - (ring/orb removed 2026-12-16: it crossed Sahed's face/eye)
 * - a golden depth ring at centre that grows with scroll, giving the
 *   Doctor-Strange portal real 3D depth behind the spark canvas
 * Performance (threejs-performance skill): one Points draw + two torus
 * draws, DPR capped (1.5 desktop / 1.25 mobile), no antialias, no
 * shadows, pauses offscreen / hidden tab, full dispose on unmount.
 * Mobile: fewer points, no mouse parallax.
 */
export default function HeroThree({ mobile = false }: { mobile?: boolean }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "low-power" });
    } catch {
      return; // no WebGL: hero stays as-is
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1 : 1.25));
    renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 60);
    camera.position.z = 14;

    // --- star depth field: single Points draw, vertex colours ---
    const COUNT = mobile ? 260 : 650;
    const pos = new Float32Array(COUNT * 3);
    const col = new Float32Array(COUNT * 3);
    const palette = [new THREE.Color("#f7f3ea"), new THREE.Color("#7c5cff"), new THREE.Color("#2f5bff"), new THREE.Color("#f0a63c")];
    for (let i = 0; i < COUNT; i++) {
      // Star tunnel: points form a tube around the camera axis, so
      // scrolling forward feels like flying into the scene.
      const ang = Math.random() * Math.PI * 2;
      const rad = 3.2 + Math.pow(Math.random(), 0.7) * 10;
      pos[i * 3] = Math.cos(ang) * rad;
      pos[i * 3 + 1] = Math.sin(ang) * rad * 0.72;
      pos[i * 3 + 2] = 4 - Math.random() * 30;
      const c = palette[Math.random() < 0.72 ? Math.floor(Math.random() * 3) : 3];
      const dim = 0.35 + Math.random() * 0.65;
      col[i * 3] = c.r * dim; col[i * 3 + 1] = c.g * dim; col[i * 3 + 2] = c.b * dim;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const starMat = new THREE.PointsMaterial({
      size: mobile ? 0.09 : 0.075, vertexColors: true, transparent: true,
      opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // --- golden portal depth ring: grows/fades with scroll progress ---
    const portalMat = new THREE.MeshBasicMaterial({ color: "#f0a63c", transparent: true, opacity: 0, depthWrite: false });
    const portal = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.05, 8, 110), portalMat);
    const portal2Mat = new THREE.MeshBasicMaterial({ color: "#b96f14", transparent: true, opacity: 0, depthWrite: false });
    const portal2 = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.03, 8, 110), portal2Mat);
    portal.position.z = -3; portal2.position.z = -4.5;
    scene.add(portal, portal2);

    const resize = () => {
      const w = el.clientWidth || 1, h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    // mouse parallax target (desktop fine-pointer only)
    const target = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 1.6;
      target.y = -(e.clientY / window.innerHeight - 0.5) * 1.0;
    };
    if (!mobile) window.addEventListener("pointermove", onMove, { passive: true });

    let raf = 0, running = false, visible = true;
    const clock = new THREE.Timer();
    const tick = () => {
      if (!running) return;
      raf = requestAnimationFrame(tick);
      clock.update();
      const t = clock.getElapsed();
      // damped parallax: camera eases toward pointer, stars gain depth
      const pinEarly = window.innerHeight * (mobile ? 1.2 : 1.75);
      const pEarly = Math.min(1, Math.max(0, window.scrollY / pinEarly));
      camera.position.z = 14 - pEarly * 7; // fly into the tunnel on scroll
      camera.position.x += (target.x - camera.position.x) * 0.045;
      camera.position.y += (target.y - camera.position.y) * 0.045;
      camera.lookAt(0, 0, -4);
      stars.rotation.z = t * 0.008;
      stars.position.y = Math.sin(t * 0.12) * 0.18;
      // portal depth follows the pinned hero scroll (pin = 175% / 120%)
      const pin = window.innerHeight * (mobile ? 1.2 : 1.75);
      const p = Math.min(1, Math.max(0, window.scrollY / pin));
      const grow = THREE.MathUtils.smoothstep(p, 0.18, 0.72);
      const fade = grow * (1 - THREE.MathUtils.smoothstep(p, 0.82, 0.98));
      portal.scale.setScalar(0.25 + grow * 2.6);
      portal2.scale.setScalar(0.2 + grow * 3.1);
      portal.rotation.z = t * 0.6 + p * 4;
      portal2.rotation.z = -t * 0.45 - p * 3;
      portalMat.opacity = fade * 0.75;
      portal2Mat.opacity = fade * 0.45;
      renderer.render(scene, camera);
    };
    const start = () => { if (!running && visible && !document.hidden) { running = true; clock.update(); raf = requestAnimationFrame(tick); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }, { threshold: 0.02 });
    io.observe(el);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);
    start();

    return () => {
      stop(); io.disconnect(); ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      if (!mobile) window.removeEventListener("pointermove", onMove);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | undefined;
        mat?.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [mobile]);

  return <div ref={host} aria-hidden="true" className="pointer-events-none absolute inset-0" />;
}
