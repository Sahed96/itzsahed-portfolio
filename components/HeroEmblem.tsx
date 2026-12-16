"use client";
import { useEffect, useRef } from "react";
export default function HeroEmblem(){
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(!ref.current||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    let dead=false,raf=0;let renderer:any;
    (async()=>{
      const THREE=await import("three");
      const {GLTFLoader}=await import("three/examples/jsm/loaders/GLTFLoader.js");
      if(dead||!ref.current)return;
      const el=ref.current,w=el.clientWidth||300,h=el.clientHeight||300;
      renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(w,h);
      el.appendChild(renderer.domElement);
      const scene=new THREE.Scene();
      const cam=new THREE.PerspectiveCamera(38,w/h,.1,50);cam.position.set(0,.2,9.4);
      scene.add(new THREE.AmbientLight(0xffffff,1.6));
      const key=new THREE.DirectionalLight(0xffffff,3);key.position.set(3,4,5);scene.add(key);
      const amber=new THREE.PointLight(0xf0a63c,30);amber.position.set(-3,1,3);scene.add(amber);
      const cobalt=new THREE.PointLight(0x2f5bff,30);cobalt.position.set(3,-2,3);scene.add(cobalt);
      const group=new THREE.Group();scene.add(group);
      try{
        const gltf=await new GLTFLoader().loadAsync("/models/sahed-emblem.glb");
        if(dead)return;group.add(gltf.scene);el.dataset.loaded="1";
      }catch{return;}
      const t0=performance.now();
      const tick=(now:number)=>{
        if(dead)return;raf=requestAnimationFrame(tick);
        const t=(now-t0)/1000;
        const p=Math.min(scrollY/(innerHeight*1.4),1);
        group.rotation.y=t*.45+p*Math.PI*2.2;
        group.rotation.x=Math.sin(t*.6)*.14+p*.5;
        group.position.y=Math.sin(t*1.1)*.14+p*.8;
        const s=1-p*.18;group.scale.setScalar(s);
        renderer.render(scene,cam);
      };
      raf=requestAnimationFrame(tick);
    })();
    return()=>{dead=true;cancelAnimationFrame(raf);renderer?.dispose?.();ref.current?.replaceChildren();};
  },[]);
  return <div ref={ref} className="hero-emblem" aria-hidden="true"/>;
}
