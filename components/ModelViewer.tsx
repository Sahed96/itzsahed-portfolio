"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Generic lazy GLB viewer for the "Beyond the Digital Canvas" scene layer.
 * - Three.js is dynamically imported only when the viewer nears the viewport.
 * - IntersectionObserver pauses rendering offscreen; reduced-motion renders nothing.
 * - DPR capped (1.5 desktop / 1.25 small screens), rotation follows scroll progress.
 * - Missing/broken model files fail gracefully to a faint ring placeholder.
 */
export default function ModelViewer({ src, className = "" }: { src: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "loaded" | "failed">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setState("failed");
      return;
    }
    let dead = false;
    let started = false;
    let running = false;
    let raf = 0;
    let renderer: any = null;
    let scene: any = null;
    let group: any = null;
    let ro: ResizeObserver | null = null;

    const tick = (now: number) => {
      if (dead || !running || !renderer) return;
      raf = requestAnimationFrame(tick);
      const t = now / 1000;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const p = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
      if (group) {
        group.rotation.y = 0.5 + t * 0.32 + p * Math.PI * 1.8;
        group.rotation.x = Math.sin(t * 0.5) * 0.12 + (p - 0.5) * 0.35;
        group.position.y = Math.sin(t * 1.1) * 0.08;
      }
      renderer.render(scene, tickCam);
    };
    let tickCam: any = null;

    const init = async () => {
      try {
        const THREE = await import("three");
        const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
        if (dead) return;
        const w = el.clientWidth || 240;
        const h = el.clientHeight || 240;
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
        const dprCap = window.innerWidth < 768 ? 1.25 : 1.5;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
        renderer.setSize(w, h);
        renderer.domElement.className = "model-canvas";
        el.appendChild(renderer.domElement);

        scene = new THREE.Scene();
        const cam = new THREE.PerspectiveCamera(38, w / h, 0.1, 60);
        tickCam = cam;
        const fit = () => {
          const cw = el.clientWidth || 240;
          const ch = el.clientHeight || 240;
          const aspect = cw / ch;
          cam.aspect = aspect;
          // model is normalised to ~2.4 units; fit height, then width if narrow
          const distH = 1.2 / Math.tan((cam.fov * Math.PI) / 360);
          cam.position.set(0, 0.15, (distH / Math.min(1, aspect)) * 1.18);
          cam.lookAt(0, 0, 0);
          cam.updateProjectionMatrix();
          renderer?.setSize(cw, ch);
        };
        fit();
        ro = new ResizeObserver(fit);
        ro.observe(el);

        scene.add(new THREE.AmbientLight(0xffffff, 1.6));
        const key = new THREE.DirectionalLight(0xffffff, 3);
        key.position.set(3, 4, 5);
        scene.add(key);
        const amber = new THREE.PointLight(0xf0a63c, 26);
        amber.position.set(-3, 1, 3);
        scene.add(amber);
        const cobalt = new THREE.PointLight(0x2f5bff, 26);
        cobalt.position.set(3, -2, 3);
        scene.add(cobalt);

        group = new THREE.Group();
        scene.add(group);

        const gltf = await new GLTFLoader().loadAsync(src);
        if (dead) return;
        const box = new THREE.Box3().setFromObject(gltf.scene);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const s = 2.4 / maxDim;
        gltf.scene.scale.setScalar(s);
        gltf.scene.position.set(-center.x * s, -center.y * s, -center.z * s);
        group.add(gltf.scene);
        setState("loaded");
        if (running) {
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(tick);
        }
      } catch {
        if (!dead) setState("failed");
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.some((e) => e.isIntersecting);
        running = vis && !document.hidden;
        if (vis && !started) {
          started = true;
          void init();
        } else if (running && renderer) {
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(tick);
        } else {
          cancelAnimationFrame(raf);
        }
      },
      { rootMargin: "240px 0px", threshold: 0.01 }
    );
    io.observe(el);
    const onVis = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      }
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      dead = true;
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      if (scene) {
        scene.traverse((obj: any) => {
          obj.geometry?.dispose?.();
          const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
          mats.forEach((m: any) => {
            Object.values(m).forEach((v: any) => {
              if (v && typeof v === "object" && "isTexture" in v) v.dispose?.();
            });
            m.dispose?.();
          });
        });
      }
      renderer?.dispose?.();
      renderer?.forceContextLoss?.();
      el.replaceChildren();
    };
  }, [src]);

  return (
    <div ref={ref} className={`model-viewer ${className}`} data-state={state} aria-hidden="true" />
  );
}
