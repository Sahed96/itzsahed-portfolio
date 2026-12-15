"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Light Three.js hero layer (Sahed 2026-12-16):
 * - star/particle depth field with mouse parallax (desktop)
 * - a slowly turning ring + orb near the photo (never over the face)
 * - a golden depth ring at centre that grows with scroll, giving the
 *   Doctor-Strange portal real 3D depth behind the spark canvas
 * Performance (threejs-performance skill): one Points draw + two torus
 * draws, DPR capped (1.5 desktop / 1.25 mobile), no antialias, no
 * shadows, pauses offscreen / hidden tab, full dispose on unmount.
 * Mobile: fewer points, no mouse parallax, smaller ring.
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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.5));
    renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 60);
    camera.position.z = 14;

    // --- star depth field: single Points draw, vertex colours ---
    const COUNT = mobile ? 340 : 900;
    const pos = new Float32Array(COUNT * 3);
    const col = new Float32Array(COUNT * 3);
    const palette = [new THREE.Color("#e8f4ff"), new THREE.Color("#7dd3fc"), new THREE.Color("#38bdf8"), new THREE.Color("#fde68a")];
    for (let i = 0; i < COUNT; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 34;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 2] = -Math.random() * 16;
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

    // --- ring + orb near the photo (upper-right, clear of the face) ---
    const ringGroup = new THREE.Group();
    const ringMat = new THREE.MeshBasicMaterial({ color: "#7dd3fc", transparent: true, opacity: 0.55 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.022, 8, 90), ringMat);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.012, 8, 90),
      new THREE.MeshBasicMaterial({ color: "#38bdf8", transparent: true, opacity: 0.3 }));
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14),
      new THREE.MeshBasicMaterial({ color: "#bae6fd", transparent: true, opacity: 0.95 }));
    ringGroup.add(ring, ring2, orb);
    ringGroup.position.set(mobile ? 2.7 : 9.2, mobile ? 6.4 : 4.7, -2);
    ringGroup.scale.setScalar(mobile ? 0.38 : 0.72);
    ringGroup.rotation.x = 1.15;
    scene.add(ringGroup);

    // --- golden portal depth ring: grows/fades with scroll progress ---
    const portalMat = new THREE.MeshBasicMaterial({ color: "#fbbf24", transparent: true, opacity: 0, depthWrite: false });
    const portal = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.05, 8, 110), portalMat);
    const portal2Mat = new THREE.MeshBasicMaterial({ color: "#f59e0b", transparent: true, opacity: 0, depthWrite: false });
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
      camera.position.x += (target.x - camera.position.x) * 0.045;
      camera.position.y += (target.y - camera.position.y) * 0.045;
      camera.lookAt(0, 0, -4);
      stars.rotation.z = t * 0.008;
      stars.position.y = Math.sin(t * 0.12) * 0.18;
      ringGroup.rotation.z = t * 0.35;
      ring.rotation.y = Math.sin(t * 0.5) * 0.35;
      orb.position.set(Math.cos(t * 0.9) * 1.55, Math.sin(t * 0.9) * 1.55, 0);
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
