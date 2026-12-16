"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import dynamic from "next/dynamic";
const DitherVeil=dynamic(()=>import("@/components/reactbits/DitherVeil"),{ssr:false});
const HeroEmblem=dynamic(()=>import("@/components/HeroEmblem"),{ssr:false});
const ModelViewer=dynamic(()=>import("@/components/ModelViewer"),{ssr:false});
const GhostFibers=dynamic(()=>import("@/components/reactbits/GhostFibers"),{ssr:false});
const CrystalizedBall=dynamic(()=>import("@/components/reactbits/CrystalizedBall"),{ssr:false});
const FlexCarousel=dynamic(()=>import("@/components/reactbits/FlexCarousel"),{ssr:false});
const HoloCard=dynamic(()=>import("@/components/reactbits/HoloCard"),{ssr:false});

const WA = "https://wa.me/8801521404818";
const chapters = [["about","About"],["courses","Courses"],["work","Work"],["journey","Journey"],["certificates","Certificates"],["students","Students"],["contact","Contact"]] as const;
const courses = [
  {n:"01",t:"Web Design & Development",d:"HTML, CSS, JavaScript and modern tools — build real websites from zero, step by step.",tags:["HTML/CSS","JavaScript","Responsive","Freelancing"],img:"/images/training/about-teaching-projector.jpg",model:"/models/course-web.glb",bg:"#2f5bff",fg:"#ffffff"},
  {n:"02",t:"IT Support Service",d:"Practical skills to solve everyday computer, network and office IT problems yourself, with confidence.",tags:["Hardware","Networking","Troubleshooting","Office tools"],img:"/images/training/with-student.jpg",model:"/models/course-it.glb",bg:"#6d4bd8",fg:"#ffffff"},
  {n:"03",t:"Digital Marketing",d:"Facebook Pages, content and practical ways to reach real customers for your business or service online.",tags:["Facebook Page","Content","SEO basics","Local business"],img:"/images/training/class-wide.jpg",model:"/models/course-marketing.glb",bg:"#f0a63c",fg:"#0a0f24"},
];
const journey = [
  ["2021","BBS Population Census","Data collector — field work with real people and real data."],
  ["2022 —","Bogura Helpline","IT Support Service at Bogura Helpline, serving local people with 33 digital services."],
  ["Trainer","Skillguru · SEO Expate Bangladesh","Short-course trainer in web and digital skills."],
  ["2025 — 26","e-Learning and Earning Ltd.","Trainer, Web Design & Development — Bogura branch."],
];
const certs = [
  ["/images/certificates/nsda-web-design-level3.jpg","NSDA Level-3 — Web Design & Development for Freelancing"],
  ["/images/certificates/nsda-it-support-level3.jpg","NSDA Level-3 — IT Support Service"],
  ["/images/certificates/nsda-digital-marketing-level3.jpg","NSDA Level-3 — Digital Marketing for Freelancing"],
  ["/images/certificates/programming-hero-web-development.jpg","Programming Hero — Complete Web Development"],
  ["/images/certificates/dyd-freelancing-training.jpg","DYD — Freelancing Training Course"],
];
const training = [
  {src:"/images/training/class-teaching.jpg",alt:"Sahed teaching in class",title:"In the classroom"},
  {src:"/images/training/class-wide.jpg",alt:"Full class at computers",title:"Learning by doing"},
  {src:"/images/training/class-aisle.jpg",alt:"Sahed with students",title:"With my students"},
];
function Hud({left,right}:{left:string;right:string}){
  return <div className="hud-row"><span className="mono scramble">{left}</span><span className="mono">{right}</span></div>;
}
export default function Home(){
  const lenisRef = useRef<Lenis|null>(null);
  const [menu,setMenu]=useState(false);
  const [sent,setSent]=useState(false);
  const [top,setTop]=useState(false);
  const [active,setActive]=useState("about");
  const [certOpen,setCertOpen]=useState<number|null>(null);
  const [fineDesktop,setFineDesktop]=useState(false);
  useEffect(()=>{const mq=window.matchMedia("(min-width:901px) and (pointer:fine)");const f=()=>setFineDesktop(mq.matches);f();mq.addEventListener("change",f);return ()=>mq.removeEventListener("change",f);},[]);
  useEffect(()=>{ if(!menu&&certOpen===null) return; const k=(e:KeyboardEvent)=>{if(e.key==="Escape"){setMenu(false);setCertOpen(null)} if(certOpen!==null&&e.key==="ArrowRight")setCertOpen((certOpen+1)%certs.length); if(certOpen!==null&&e.key==="ArrowLeft")setCertOpen((certOpen+certs.length-1)%certs.length)}; document.addEventListener("keydown",k); return ()=>document.removeEventListener("keydown",k); },[menu,certOpen]);
  useEffect(()=>{ if(certOpen!==null||menu){lenisRef.current?.stop();document.body.style.overflow="hidden"}else{lenisRef.current?.start();document.body.style.overflow=""} return ()=>{document.body.style.overflow=""} },[certOpen,menu]);
  useEffect(()=>{
    if("scrollRestoration" in history) history.scrollRestoration="manual";
    window.scrollTo(0,0);
    gsap.registerPlugin(ScrollTrigger);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const desktopMq = window.matchMedia("(min-width: 768px) and (pointer: fine)");
    let lenis:Lenis|null=null, raf=0;
    if(desktopMq.matches && !reduced){
      lenis=new Lenis({lerp:0.09}); lenisRef.current=lenis;
      lenis.on("scroll",ScrollTrigger.update);
      const loop=(t:number)=>{lenis?.raf(t);raf=requestAnimationFrame(loop)}; raf=requestAnimationFrame(loop);
    }
    const onScroll=()=>setTop(window.scrollY>900);
    window.addEventListener("scroll",onScroll,{passive:true});
    // spring name physics (approved, original values)
    const cleanups:(()=>void)[]=[];
    if(!reduced && window.matchMedia("(hover:hover) and (pointer:fine)").matches){
      type L={el:HTMLElement;x:number;y:number;vx:number;vy:number;r:number;vr:number};
      const spring=(host:HTMLElement|null,els:HTMLElement[],radius:number,push:number,stiff:number,damp:number,maxD:number)=>{
        if(!host||!els.length)return;
        const letters:L[]=els.map(el=>({el,x:0,y:0,vx:0,vy:0,r:0,vr:0}));
        let homes:{x:number;y:number}[]=[];
        const measure=()=>{homes=letters.map(l=>{const r=l.el.getBoundingClientRect();return{x:r.left+r.width/2-l.x,y:r.top+window.scrollY+r.height/2-l.y}})};
        const ptr={x:-9999,y:-9999,vx:0,vy:0,inside:false,t:0}; let running=false;
        const tick=(_t:number,deltaMs:number)=>{
          const steps=2,dt=Math.min(2,Math.max(.25,deltaMs/16.667))/steps; let settled=!ptr.inside;
          letters.forEach((l,i)=>{const hx=homes[i].x,hy=homes[i].y-window.scrollY;
            for(let s=0;s<steps;s++){let ax=-stiff*l.x-damp*l.vx,ay=-stiff*l.y-damp*l.vy;
              if(ptr.inside){const dx=hx+l.x-ptr.x,dy=hy+l.y-ptr.y,dist=Math.max(12,Math.hypot(dx,dy));
                if(dist<radius){const f=Math.pow(1-dist/radius,2);ax+=(dx/dist)*f*push+ptr.vx*f*.014;ay+=(dy/dist)*f*push*.8+ptr.vy*f*.014;}}
              l.vx+=ax*dt;l.vy+=ay*dt;l.x+=l.vx*dt;l.y+=l.vy*dt;
              const disp=Math.hypot(l.x,l.y); if(disp>maxD){l.x*=maxD/disp;l.y*=maxD/disp;l.vx*=.6;l.vy*=.6;}
              const rt=Math.max(-16,Math.min(16,l.vx*1.15)); l.vr+=((rt-l.r)*.07-l.vr*.22)*dt; l.r+=l.vr*dt;}
            l.el.style.transform=`translate3d(${l.x.toFixed(2)}px,${l.y.toFixed(2)}px,0) rotate(${l.r.toFixed(2)}deg)`;
            if(Math.abs(l.x)>.06||Math.abs(l.y)>.06||Math.abs(l.vx)>.06||Math.abs(l.vy)>.06)settled=false;});
          ptr.vx*=.82;ptr.vy*=.82;
          if(settled){letters.forEach(l=>{l.x=l.y=l.vx=l.vy=l.r=l.vr=0;l.el.style.transform=""});gsap.ticker.remove(tick);running=false;}
        };
        const wake=()=>{if(!running){measure();running=true;gsap.ticker.add(tick)}};
        const move=(e:PointerEvent)=>{const now=performance.now(),d=Math.max(8,now-(ptr.t||now));ptr.vx=(e.clientX-ptr.x)/d*16.667;ptr.vy=(e.clientY-ptr.y)/d*16.667;ptr.x=e.clientX;ptr.y=e.clientY;ptr.t=now;ptr.inside=true;wake()};
        const leave=()=>{ptr.inside=false;wake()};
        host.addEventListener("pointermove",move,{passive:true});host.addEventListener("pointerleave",leave);
        cleanups.push(()=>{host.removeEventListener("pointermove",move);host.removeEventListener("pointerleave",leave);gsap.ticker.remove(tick)});
      };
      spring(document.querySelector(".hero-name"),gsap.utils.toArray<HTMLElement>(".hero-name .spring-letter"),300,2.6,.032,.095,58);
    }
    // scramble decode labels
    const chars="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/_";
    document.querySelectorAll<HTMLElement>(".scramble").forEach(el=>{
      const final=el.textContent||"";
      ScrollTrigger.create({trigger:el,start:"top 92%",once:true,onEnter:()=>{
        if(reduced)return; let frame=0;
        const iv=setInterval(()=>{frame++;el.textContent=final.split("").map((c,i)=>i<frame/2||c===" "?c:chars[Math.floor(Math.random()*chars.length)]).join("");
          if(frame/2>=final.length){el.textContent=final;clearInterval(iv)}},34);
      }});
    });
    const mm=gsap.matchMedia();
    const ctx=gsap.context(()=>{
      mm.add({isDesktop:"(min-width:768px) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
              isMobile:"(max-width:767px) and (prefers-reduced-motion:no-preference), (pointer:coarse) and (prefers-reduced-motion:no-preference)",
              reduceMotion:"(prefers-reduced-motion:reduce)"},(mmCtx)=>{
        const {isDesktop,reduceMotion}=mmCtx.conditions as {isDesktop:boolean;isMobile:boolean;reduceMotion:boolean};
        if(reduceMotion){gsap.set("*",{clearProps:"transform,opacity"});return;}
        const mob=!isDesktop;
        // progress rail
        gsap.to(".rail .track i",{scaleY:1,ease:"none",scrollTrigger:{start:0,end:"max",scrub:.3}});
        // chapter active state
        chapters.forEach(([id])=>ScrollTrigger.create({trigger:"#"+id,start:"top center",end:"bottom center",onToggle:s=>{if(s.isActive)setActive(id)}}));
        // HERO pinned scene: wipe, photo zoom/shift, lines drift opposite
        // Blender frame sequence background: /frames/hero/frame_0001..0048.jpg, scrubbed by hero progress.
        // Missing frames leave the canvas transparent -> gradient + cutout photo fallback stays readable.
        const seqCanvas=document.querySelector<HTMLCanvasElement>(".hero-seq");
        const seq={p:0,ready:false};
        let seqDraw=()=>{};
        if(seqCanvas){
          const sctx=seqCanvas.getContext("2d");
          const FRAMES=48, imgs:HTMLImageElement[]=[], loaded=new Array(FRAMES).fill(false);
          const drawFrame=()=>{
            if(!sctx||!seq.ready)return;
            const dpr=Math.min(window.devicePixelRatio||1,1.5);
            const w=seqCanvas.clientWidth,h=seqCanvas.clientHeight;
            if(!w||!h)return;
            if(seqCanvas.width!==Math.round(w*dpr)){seqCanvas.width=Math.round(w*dpr);seqCanvas.height=Math.round(h*dpr);}
            let idx=Math.round(seq.p*(FRAMES-1));
            if(!loaded[idx]){let best=-1,bd=1e9;for(let i=0;i<FRAMES;i++)if(loaded[i]&&Math.abs(i-idx)<bd){bd=Math.abs(i-idx);best=i;} if(best<0)return; idx=best;}
            const im=imgs[idx],cw=seqCanvas.width,ch=seqCanvas.height;
            const sc=Math.max(cw/im.naturalWidth,ch/im.naturalHeight);
            const dw=im.naturalWidth*sc,dh=im.naturalHeight*sc;
            sctx.clearRect(0,0,cw,ch);
            sctx.drawImage(im,(cw-dw)/2,(ch-dh)/2,dw,dh);
          };
          seqDraw=drawFrame;
          for(let i=0;i<FRAMES;i++){const im=new Image();imgs.push(im);
            im.onload=()=>{loaded[i]=true;if(!seq.ready){seq.ready=true;seqCanvas.classList.add("loaded");}drawFrame();};
            im.onerror=()=>{loaded[i]=false;};
            im.src="/frames/hero/frame_"+String(i+1).padStart(4,"0")+".jpg";}
          window.addEventListener("resize",drawFrame);
          cleanups.push(()=>window.removeEventListener("resize",drawFrame));
        }
        const heroTl=gsap.timeline({scrollTrigger:{trigger:".hero",start:"top top",end:mob?"+=140%":"+=150%",pin:true,scrub:mob?.25:.55,anticipatePin:1}});
        heroTl.to(seq,{p:1,duration:1,ease:"none",onUpdate:()=>seqDraw()},0);
        heroTl.to(".hero-photo",{scale:1.14,transformOrigin:"50% 0%",xPercent:mob?-5:8,yPercent:-4,duration:1,ease:"none"},0)
          .to(".hero-name",{xPercent:mob?-12:-14,scale:1.18,duration:1,ease:"none"},0)
          .to(".hero-line.l1",{xPercent:-38,opacity:.05,duration:1,ease:"none"},0)
          .to(".hero-line.l2",{xPercent:34,duration:1,ease:"none"},0)
          .to(".hero-line.l3",{xPercent:-46,opacity:.05,duration:1,ease:"none"},0)
          .to(".hero-manifesto,.hero-cta,.scroll-cue",{y:-50,opacity:0,duration:.55,ease:"none"},0);
        gsap.fromTo(".hero-inner > *",{y:26},{y:0,duration:.8,stagger:.07,ease:"power3.out",clearProps:"transform"});
        // MANIFESTO interlude: bg morph ink -> deep blue -> paper, lines reveal, signal line draws
        const maniEl=document.querySelector<HTMLElement>(".manifesto");
        if(maniEl){
          const maniTl=gsap.timeline({scrollTrigger:mob
            ?{trigger:maniEl,start:"top 80%",end:"bottom 42%",scrub:.4}
            :{trigger:maniEl,start:"top top",end:"+=115%",pin:true,scrub:.55,anticipatePin:1}});
          maniTl.fromTo(maniEl,{backgroundColor:"#0a0f24",color:"#f7f3ea"},{backgroundColor:"#1b2a6b",duration:.45,ease:"none"},0)
            .to(maniEl,{backgroundColor:"#f4ede1",duration:.55,ease:"none"},.45)
            .to(maniEl,{color:"#0a0f24",duration:.22,ease:"none"},.44)
            .fromTo(".mani-line",{yPercent:112,opacity:0},{yPercent:0,opacity:1,stagger:.13,duration:.5,ease:"power2.out"},0)
            .fromTo(".mani-signal path",{strokeDashoffset:100},{strokeDashoffset:0,duration:.85,ease:"none"},.05)
            .fromTo(".mani-node",{opacity:0,scale:0},{opacity:1,scale:1,stagger:.16,duration:.18,ease:"back.out(2)"},.42)
            .to(".mani-accent",{color:"#1d4ed8",duration:.4,ease:"none"},.6)
            .to(".mani-signal path",{stroke:"#1d4ed8",duration:.4,ease:"none"},.6)
            .to(".mani-node",{fill:"#b96f14",duration:.4,ease:"none"},.6)
            .fromTo(".mani-caption",{opacity:0,y:24},{opacity:1,y:0,duration:.3,ease:"power2.out"},.55);
        }
        // ABOUT folder cards unfold/scatter scrub
        gsap.fromTo(".about-head",{y:70,opacity:0},{y:0,opacity:1,duration:1,ease:"power3.out",scrollTrigger:{trigger:"#about",start:"top 72%"}});
        const aboutTl=gsap.timeline({scrollTrigger:{trigger:".about-cards",start:"top 85%",end:"bottom 35%",scrub:.6}});
        aboutTl.fromTo(".about-card.c1",{rotation:0,x:60,y:40,scale:.9},{rotation:-3,x:0,y:0,scale:1,ease:"none"},0)
          .fromTo(".about-card.c2",{rotation:0,x:-70,y:70,scale:.9},{rotation:3,x:0,y:-10,scale:1,ease:"none"},0)
          .fromTo(".about-card.c3",{rotation:0,y:90,scale:.9},{rotation:-1.5,y:-18,scale:1,ease:"none"},0);
        // counters
        document.querySelectorAll<HTMLElement>("[data-count]").forEach(el=>{
          const target=parseFloat(el.dataset.count||"0"),obj={v:0};
          gsap.to(obj,{v:target,duration:1.4,ease:"power2.out",scrollTrigger:{trigger:el,start:"top 96%",once:true},
            onUpdate:()=>{el.textContent=String(Math.round(obj.v))+(el.dataset.suffix||"")}});
        });
        // COURSES pinned chapter cards expand/tilt away
        const cards=gsap.utils.toArray<HTMLElement>(".course-card");
        gsap.set(cards,{transformPerspective:1400});
        cards.forEach((c,i)=>{ if(i>0) gsap.set(c,{yPercent:112,rotationX:9,scale:.96}); });
        const courseTl=gsap.timeline({scrollTrigger:{trigger:"#courses",start:"top top",end:mob?"+=260%":"+=280%",pin:true,scrub:mob?.25:.55,anticipatePin:1}});
        cards.forEach((c,i)=>{
          if(i===0){courseTl.to(c,{scale:.92,rotationX:-7,opacity:.35,duration:1,ease:"power1.inOut"},0);}
          else{
            courseTl.to(c,{yPercent:0,rotationX:0,scale:1,duration:1,ease:"power1.inOut"},i-1);
            if(i<cards.length-1) courseTl.to(c,{scale:.92,rotationX:-7,opacity:.35,duration:1,ease:"power1.inOut"},i);
          }
          const img=c.querySelector(".cc-visual img");
          if(img) courseTl.fromTo(img,{scale:1.08,xPercent:-2,transformOrigin:"50% 0%"},{scale:1,xPercent:2,duration:1,ease:"none"},Math.max(0,i-1));
        });
        // generic scene entrances: tilt + rise, parallax backdrops
        gsap.utils.toArray<HTMLElement>(".tilt-in").forEach(el=>{
          gsap.fromTo(el,{y:80,rotationX:mob?4:8,opacity:0,transformPerspective:1200},
            {y:0,rotationX:0,opacity:1,duration:1,ease:"power3.out",scrollTrigger:{trigger:el,start:"top 86%"}});
        });
        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach(el=>{
          const amt=parseFloat(el.dataset.parallax||"40");
          gsap.fromTo(el,{y:amt},{y:-amt,ease:"none",scrollTrigger:{trigger:el.closest(".scene")||el,start:"top bottom",end:"bottom top",scrub:.6}});
        });
        gsap.utils.toArray<HTMLElement>(".backdrop-word").forEach(el=>{gsap.fromTo(el,{xPercent:-8,scale:1.05},{xPercent:8,scale:1,ease:"none",scrollTrigger:{trigger:el.closest(".scene")||el,start:"top bottom",end:"bottom top",scrub:.35}});});
        gsap.utils.toArray<HTMLElement>(".scene-inner").forEach(el=>{gsap.fromTo(el,{y:mob?36:60,scale:.985},{y:0,scale:1,ease:"none",scrollTrigger:{trigger:el,start:"top bottom",end:"top 45%",scrub:.35}});});
        // per-section beautiful entrances (transform/opacity only, light on mobile)
        gsap.utils.toArray<HTMLElement>(".scene .big-head:not(.about-head)").forEach(el=>{
          gsap.fromTo(el,{y:mob?44:70,opacity:0,rotationX:mob?5:9,transformPerspective:1100,transformOrigin:"50% 100%"},
            {y:0,opacity:1,rotationX:0,duration:.85,ease:"power3.out",scrollTrigger:{trigger:el,start:"top 94%",once:true}});
        });
        gsap.utils.toArray<HTMLElement>(".hud-row").forEach(el=>{
          gsap.fromTo(el,{opacity:0,x:mob?-18:-34},{opacity:1,x:0,duration:.8,ease:"power2.out",scrollTrigger:{trigger:el,start:"top 92%",once:true}});
        });
        gsap.utils.toArray<HTMLElement>(".chips .chip, .cert-item, .edu > div").forEach((el,i)=>{
          gsap.fromTo(el,{y:24,opacity:0,scale:.96},{y:0,opacity:1,scale:1,duration:.65,delay:(i%6)*.05,ease:"back.out(1.6)",scrollTrigger:{trigger:el,start:"top 94%",once:true}});
        });
        gsap.utils.toArray<HTMLElement>(".about-card img, .student-card img").forEach(img=>{
          gsap.fromTo(img,{scale:1.07,transformOrigin:"50% 0%"},{scale:1,ease:"none",scrollTrigger:{trigger:img,start:"top bottom",end:"bottom top",scrub:.5}});
        });
        gsap.utils.toArray<HTMLElement>(".stat").forEach((el,i)=>{
          gsap.fromTo(el,{y:34,opacity:0},{y:0,opacity:1,duration:.8,delay:i*.09,ease:"power3.out",scrollTrigger:{trigger:el,start:"top 94%",once:true}});
        });
        // work image inner parallax
        gsap.fromTo(".work-holo",{y:26},{y:-14,ease:"none",scrollTrigger:{trigger:"#work",start:"top bottom",end:"bottom top",scrub:.6}});
        // journey line + steps
        gsap.to(".journey-line i",{scaleY:1,ease:"none",scrollTrigger:{trigger:".journey-list",start:"top 75%",end:"bottom 45%",scrub:.5}});
        gsap.utils.toArray<HTMLElement>(".journey-step").forEach((el,i)=>{
          gsap.fromTo(el,{x:i%2?50:-50,opacity:0},{x:0,opacity:1,duration:.9,ease:"power3.out",scrollTrigger:{trigger:el,start:"top 88%"}});
        });
        // certificate fan spread scrub
        const fan=gsap.utils.toArray<HTMLElement>(".cert-fan figure");
        fan.forEach((f,i)=>{const mid=(fan.length-1)/2;gsap.set(f,{xPercent:-50,rotation:0,x:0});});
        const fanTl=gsap.timeline({scrollTrigger:{trigger:".cert-fan",start:"top 85%",end:"center 40%",scrub:.6}});
        fan.forEach((f,i)=>{const mid=(fan.length-1)/2,d=i-mid;
          fanTl.to(f,{x:d*(mob?26:120),rotation:d*(mob?6:11),y:Math.abs(d)*16,ease:"none",duration:1},0);});
        // students collage parallax speeds
        gsap.utils.toArray<HTMLElement>(".student-card").forEach((el,i)=>{
          gsap.fromTo(el,{y:70+i*26,rotation:i===1?0:(i?-2.5:2.5),opacity:0},
            {y:0,rotation:i===1?0:(i?-1:1),opacity:1,duration:1,ease:"power3.out",scrollTrigger:{trigger:el,start:"top 90%"}});
        });
        // ALL-UNIQUE distinct motions per section
        gsap.utils.toArray<HTMLElement>(".mani-waves span").forEach((el,i)=>{
          gsap.fromTo(el,{xPercent:i%2?6:-6},{xPercent:i%2?-6:6,ease:"none",
            scrollTrigger:{trigger:".manifesto",start:"top bottom",end:"bottom top",scrub:.5}});});
        gsap.fromTo(".work-card",{rotation:-1.5,y:46},{rotation:-.55,y:0,ease:"none",
          scrollTrigger:{trigger:"#work",start:"top 78%",end:"center 45%",scrub:.5}});
        gsap.fromTo(".film-strip",{x:mob?-14:-44,rotation:-1.7},{x:mob?14:44,rotation:-.7,ease:"none",
          scrollTrigger:{trigger:"#students",start:"top bottom",end:"bottom top",scrub:.6}});
        gsap.fromTo(".orb",{scale:.86,rotation:-5},{scale:1,rotation:0,ease:"none",
          scrollTrigger:{trigger:"#contact",start:"top 85%",end:"top 25%",scrub:.5}});
        gsap.fromTo(".gallery-lights i",{opacity:.25,scaleX:.6},{opacity:1,scaleX:1,stagger:.15,ease:"none",
          scrollTrigger:{trigger:"#certificates",start:"top 75%",end:"top 30%",scrub:.5}});
        // footer giant name rise
        gsap.fromTo(".giant-sahed",{yPercent:42,opacity:.2},{yPercent:0,opacity:1,ease:"none",
          scrollTrigger:{trigger:".footer",start:"top 85%",end:"bottom bottom",scrub:.6}});
      });
    });
    const refresh=setTimeout(()=>ScrollTrigger.refresh(),600);
    const refresh2=setTimeout(()=>ScrollTrigger.refresh(),2800);
    const onLoad=()=>ScrollTrigger.refresh();
    window.addEventListener("load",onLoad);
    document.fonts?.ready.then(()=>ScrollTrigger.refresh()).catch(()=>{});
    return ()=>{clearTimeout(refresh);clearTimeout(refresh2);window.removeEventListener("load",onLoad);window.removeEventListener("scroll",onScroll);cleanups.forEach(f=>f());ctx.revert();mm.revert();cancelAnimationFrame(raf);lenis?.destroy();};
  },[]);
  const go=(id:string)=>{setMenu(false);const el=document.getElementById(id);if(!el)return;
    if(lenisRef.current)lenisRef.current.scrollTo(el,{offset:0,duration:1.4});else el.scrollIntoView({behavior:"smooth"});};
  return <div>
    <div className="frame" aria-hidden="true"/>
    <aside className="rail" aria-label="Site rail">
      <button onClick={()=>setMenu(true)} aria-label="Open menu">☰</button>
      <div className="track"><i/></div>
      <span className="emblem">SAHED — BOGURA</span>
      <a href={WA} target="_blank" rel="noreferrer" aria-label="WhatsApp" style={{color:"#fff",textDecoration:"none"}}>✆</a>
    </aside>
    <nav className="chapter-nav" aria-label="Chapters">
      {chapters.slice(0,5).map(([id,label])=><a key={id} href={"#"+id} className={active===id?"active":""}
        onClick={e=>{e.preventDefault();go(id)}}>{label}</a>)}
    </nav>
    <a className="sign-pill" href={WA} target="_blank" rel="noreferrer">Message me</a>
    <div className="mobile-bar"><strong className="font-display">SAHED.</strong><button onClick={()=>setMenu(true)}>Menu ☰</button></div>

    {/* HERO */}
    <header className="scene hero" id="top">
      <canvas className="hero-seq" aria-hidden="true"/>
      <div className="hero-inner">
        <p className="hero-manifesto">Md Golam Rosul Khan — Sahed. IT trainer from Bogura, Bangladesh. I teach people to build with computers — patiently, practically. 200+ students trained.</p>
        <HeroEmblem/><div className="hero-photo" role="img" aria-label="Md Golam Rosul Khan — Sahed"><img src="/images/sahed-cutout.webp" alt=""/><DitherVeil src="/images/sahed-cutout.webp" fit="contain" wander clickBurst revealRadius={170} inkColor="#0a0f24" paperColor="#f4ede1" rimColor="#7c5cff" /></div>
        <div className="mono" style={{position:"relative",zIndex:3}}>Scene 01 — Entrance · File 000 · ● Open</div>
        <h1 className="hero-name" aria-label="SAHED">
          {"SAHED".split("").map((c,i)=><span key={i} className={"spring-letter"+(i>=2?" hollow":"")}>{c}</span>)}
        </h1>
        <div className="hero-lines">
          <div className="hero-line l1"><small>001</small>Teach</div>
          <div className="hero-line l2"><small>002</small>Build</div>
          <div className="hero-line l3"><small>003</small>Launch</div>
        </div>
        <div className="hero-cta">
          <a className="btn btn-accent" href="#courses" onClick={e=>{e.preventDefault();go("courses")}}>See my courses</a>
          <a className="btn" href={WA} target="_blank" rel="noreferrer">Message on WhatsApp</a>
        </div>
        <div className="scroll-cue mono">Scroll ↓<br/>IT Trainer — Web · IT Support Service · Marketing</div>
      </div>
    </header>

    {/* MANIFESTO — Beyond the Digital Canvas interlude */}
    <section className="scene manifesto" id="manifesto"><div className="mani-waves" aria-hidden="true"><span/><span/><span/></div><div className="manifesto-inner">
      <Hud left="Interlude — Manifesto" right="Beyond the Digital Canvas"/>
      <h2 className="mani-title">
        <span className="mani-mask"><span className="mani-line">More than</span></span>
        <span className="mani-mask"><span className="mani-line">one discipline.</span></span>
        <span className="mani-mask"><span className="mani-line mani-accent">One curious mind.</span></span>
      </h2>
      <svg className="mani-signal" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,78 C160,78 200,26 340,26 C480,26 540,98 680,72 C820,46 880,20 1010,34 C1090,42 1150,58 1200,52" pathLength={100}/>
        <circle className="mani-node" cx="340" cy="26" r="8"/>
        <circle className="mani-node" cx="680" cy="72" r="8"/>
        <circle className="mani-node" cx="1010" cy="34" r="8"/>
      </svg>
      <p className="mono mani-caption">Mathematics · Teaching · Technology · People</p>
    </div></section>

    {/* ABOUT */}
    <section className="scene paper sec-about" id="about"><div className="backdrop-word" aria-hidden="true">ABOUT</div><div className="scene-inner">
      <Hud left="Scene 02 — The Portal · About" right="File 001 · Logged ●"/>
      <h2 className="big-head about-head">I teach people to <span className="font-serif-i" style={{textTransform:"none",color:"#2f5bff"}}>build</span> with computers</h2>
      <p className="mono">// Who I am — patiently, practically</p>
      <div className="about-grid">
        <div>
          <p style={{fontSize:18,lineHeight:1.75,maxWidth:560}}>I&apos;m Md Golam Rosul Khan — Sahed — an IT trainer from Bogura. I teach Web Design &amp; Development, IT Support Service and Digital Marketing the way I learned them: by doing real work, step by step, until it clicks.</p>
          <div className="chips">{["Quick learner","Loves learning","Curious","Patient teacher","Problem-solver"].map(c=><span className="chip" key={c}>{c}</span>)}</div>
          <div className="stat-row">
            <div className="stat"><b><span data-count="200" data-suffix="+">0</span></b><span className="mono">Students trained</span></div>
            <div className="stat"><b><span data-count="3">0</span></b><span className="mono">Subjects</span></div>
            <div className="stat"><b><span data-count="3">0</span></b><span className="mono">NSDA Level-3</span></div>
          </div>
          <div className="edu">
            <div><span><strong>MSc in Mathematics</strong> — National University</span><span className="mono">2022–2023</span></div>
            <div><span><strong>BSc (Hons) in Mathematics</strong> — Govt. Azizul Haque College, Bogura</span><span className="mono">2021</span></div>
          </div>
        </div>
        <div className="about-cards">
          <figure className="folder about-card c1"><span className="folder-tab mono">Class</span><img src="/images/training/about-teaching-projector.jpg" alt="Sahed teaching at projector"/><figcaption>Teaching in class · Bogura</figcaption></figure>
          <figure className="folder about-card c2"><span className="folder-tab mono">Students</span><img src="/images/training/about-class-standing.jpg" alt="Sahed with students"/><figcaption>With my students</figcaption></figure>
          <figure className="folder about-card c3"><span className="folder-tab mono">Lab</span><img src="/images/training/about-class-wide.jpg" alt="Classroom wide view"/><figcaption>In the classroom</figcaption></figure>
        </div>
      </div>
    </div></section>

    {/* COURSES */}
    <section className="scene dark sec-lab" id="courses"><div className="lab-scan" aria-hidden="true"/><div className="courses-viewport">
      <Hud left="Scene 03 — Digital Laboratory" right="File 002 · 3 chapters ↓"/>
      <h2 className="big-head" style={{fontSize:"clamp(42px,5.6vw,84px)",margin:"18px 0 0",whiteSpace:"nowrap"}}>Learn it. Build it.</h2>
      <div className="course-stage">
        {courses.map(c=><article className="course-card" key={c.n} style={{background:c.bg,color:c.fg}}>
          <div className="cc-body">
            <div><span className="mono">Chapter {c.n} / 03</span><h3>{c.t}</h3><p style={{fontSize:17,lineHeight:1.7,maxWidth:460}}>{c.d}</p></div>
            <div><div className="chips">{c.tags.map(t=><span className="chip" key={t}>{t}</span>)}</div>
            <a className="btn" style={{marginTop:20,background:"#0a0f24",color:"#fff"}} href={WA} target="_blank" rel="noreferrer">Ask about this course →</a></div>
          </div>
          <div className="cc-visual"><span className="cc-num">{c.n}</span><img src={c.img} alt={c.t}/><ModelViewer src={c.model} className="cc-model"/></div>
        </article>)}
      </div>
    </div></section>

    {/* WORK */}
    <section className="scene sec-exhibit" id="work"><div className="backdrop-word" aria-hidden="true">WORK</div><div className="scene-inner">
      <Hud left="Scene 04 — Exhibition" right="File 003 · Live project ●"/>
      <h2 className="big-head tilt-in" style={{fontSize:"clamp(44px,6.4vw,96px)",margin:"30px 0 0",whiteSpace:"nowrap"}}>Bogura <span className="outline-txt">Helpline</span></h2>
      <div className="work-card">
        <div className="work-img"><HoloCard className="work-holo" image="/images/work/bogura-helpline-home.jpg" alt="Bogura Helpline website" preset="gold" foilColor="#f0a63c" intensity={0.32} glare={0.28} edgeSparkle={0.35} tiltMax={9} hoverScale={1.015} shadow={false} radius={10} style={{width:"100%",aspectRatio:"3/2"}}/></div>
        <div className="work-body">
          <span className="mono">Featured — bogurahelpline.cv</span>
          <p style={{fontSize:18,lineHeight:1.75}}>A local digital service platform I build and support — 33 services for the people of Bogura, from job circulars to land and tax help, in Bangla, on any phone.</p>
          <div className="stat-row" style={{gridTemplateColumns:"1fr 1fr"}}>
            <div className="stat"><b><span data-count="33">0</span></b><span className="mono">Services</span></div>
            <div className="stat"><b style={{fontSize:"clamp(30px,3.6vw,48px)",whiteSpace:"nowrap"}}>2022—</b><span className="mono">IT Support Service</span></div>
          </div>
          <a className="btn btn-accent" style={{marginTop:24}} href="https://bogurahelpline.cv" target="_blank" rel="noreferrer">Visit bogurahelpline.cv →</a>
          <p style={{lineHeight:1.7,opacity:.75}}>Also: DEO toolkit &amp; Chrome extension · Class 6–7 math animation series · RouterSync Android app.</p>
        </div>
      </div>
      <p className="work-plaque mono">Exhibit 01 · Bogura Helpline · Live at bogurahelpline.cv · IT Support Service since 2022</p>
    </div></section>

    {/* JOURNEY */}
    <section className="scene dark sec-road" id="journey">{fineDesktop&&<div className="journey-fibers" aria-hidden="true"><GhostFibers glowColor="#5b82ff" lineColor="#b9c8ff" secondaryColor="#f0a63c" speed={0.3} threads={48} particles={0.3} sparkle={0.3} glow={0.55} density={0.8} mouseInteraction={false} pulseOnClick={false} dpr={1}/></div>}<div className="backdrop-word" aria-hidden="true">JOURNEY</div><div className="scene-inner">
      <Hud left="Scene 05 — Journey" right="File 004 · 2021 → now"/>
      <h2 className="big-head tilt-in" style={{fontSize:"clamp(44px,6.4vw,96px)",margin:"30px 0 0",whiteSpace:"nowrap"}}>The road <span className="outline-txt">so far</span></h2>
      <div className="journey-list"><div className="journey-line"><i/></div>
        {journey.map(([y,t,d],i)=><div className="journey-step" key={t}><span className="station-num" aria-hidden="true">{String(i+1).padStart(2,"0")}</span><span className="station-dot" aria-hidden="true"/><span className="yr">{y}</span><strong style={{fontSize:22}}>{t}</strong><span style={{lineHeight:1.7,opacity:.82}}>{d}</span></div>)}
      </div>
    </div></section>

    {/* CERTIFICATES */}
    <section className="scene sec-gallery" id="certificates"><div className="backdrop-word" aria-hidden="true">CERTIFIED</div><div className="scene-inner">
      <Hud left="Scene 06 — Credential Gallery" right="File 005 · NSDA ×3 ●"/>
      <div className="cert-head-row">
        <h2 className="big-head tilt-in" style={{fontSize:"clamp(48px,8vw,118px)",margin:"0"}}>Certified<span style={{color:"#b96f14"}}>.</span></h2>
        <ModelViewer src="/models/cert-folder.glb" className="cert-model"/>
      </div>
      <p className="mono cert-hint">Tap any certificate to view the full original copy ↓</p>
      <div className="gallery-lights" aria-hidden="true"><i/><i/><i/></div>
      <div className="cert-fan">
        {certs.map(([src,alt],i)=><figure key={src} style={{zIndex:i}}><button type="button" className="cert-open" onClick={()=>setCertOpen(i)} aria-label={"View full certificate: "+alt}><img src={src} alt={alt}/><span className="cert-zoom mono">View full ⤢</span></button></figure>)}
      </div>
      <div className="cert-list">
        {certs.map(([src,alt],i)=><button type="button" className="cert-item" key={src} onClick={()=>setCertOpen(i)} aria-label={"View full certificate: "+alt}><img src={src} alt={alt}/><strong>{alt}</strong><span className="mono cert-view">View full original ⤢</span></button>)}
      </div>
    </div></section>

    {/* STUDENTS */}
    <section className="scene dark sec-film" id="students"><div className="backdrop-word" aria-hidden="true">STUDENTS</div><div className="scene-inner">
      <Hud left="File 006 — Students" right="200+ trained"/>
      <h2 className="big-head tilt-in" style={{fontSize:"clamp(44px,6.4vw,96px)",margin:"30px 0 0",whiteSpace:"nowrap"}}>In the <span className="outline-txt">classroom</span></h2>
      <p className="film-slate mono">▶ Reel 01 — Real classes · Real students · Bogura</p>
      <div className="film-strip"><div className="students-carousel">
        <FlexCarousel items={[...training.map(t=>({src:t.src,alt:t.alt,title:t.title,subtitle:"Bogura"})),{src:"/images/training/hardware.jpg",alt:"Hardware practice in class",title:"Hands-on hardware",subtitle:"Bogura"},{src:"/images/training/about-class-standing.jpg",alt:"Sahed standing with students",title:"One class, one team",subtitle:"Bogura"}]} fit="landscape" cardHeight={0.92} intro="none" captureWheel={false} autoplay={false} captions/>
      </div></div>
      <p className="mono students-hint">Drag or swipe to explore the classroom</p>
      <p style={{marginTop:28,lineHeight:1.75,opacity:.82,maxWidth:640}}>Real classes, real students, real work — websites that launch, skills that earn, confidence that stays.</p>
    </div></section>

    {/* CONTACT + FOOTER */}
    <footer className="scene footer sec-orb" id="contact"><div className="orb-orbits" aria-hidden="true"><span/><span/><span/></div><div className="scene-inner">
      <Hud left="Scene 07 — Connection" right="File 007 · Bogura"/>
      <div className="contact-top">
        <h2 className="big-head tilt-in" style={{fontSize:"clamp(52px,8.5vw,128px)",margin:"30px 0 0"}}>Let&apos;s build<br/><span style={{color:"var(--amber)"}}>your skill.</span></h2>
        <div className="orb-wrap">
          <div className="orb">
            {fineDesktop&&<div className="orb-halo" aria-hidden="true"><CrystalizedBall preset="aurora" color="#5b82ff" speed={0.7} size={0.95} glow={1.6} fill={0.9} strands={8} haze={1} interactive={false}/></div>}
            <div className="orb-photo"><img src="/images/sahed-full.jpg" alt="Md Golam Rosul Khan — Sahed"/></div>
          </div>
          <p className="mono orb-caption">Sahed · Bogura · ● Open to teach</p>
        </div>
      </div>
      <div className="footer-grid">
        <div>
          <p style={{fontSize:18,lineHeight:1.75,opacity:.88}}>Want to learn web design, IT support or digital marketing — or need help for your business online? Message me, I reply personally.</p>
          <p style={{lineHeight:2}}>
            📞 <a href="tel:+8801601561858">01601-561858</a><br/>
            ✉️ <a href="mailto:sahed18khan@gmail.com">sahed18khan@gmail.com</a><br/>
            📍 Bogura, Bangladesh
          </p>
          <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
            <a className="btn btn-accent" href={WA} target="_blank" rel="noreferrer">WhatsApp 01521-404818</a>
            <a className="btn" href="https://github.com/Sahed96" target="_blank" rel="noreferrer">GitHub</a>
            <a className="btn" href="https://www.linkedin.com/in/golam-rosul-sahed" target="_blank" rel="noreferrer">LinkedIn</a>
          </div>
        </div>
        <form onSubmit={e=>{e.preventDefault();setSent(true)}}>
          <span className="mono">Send a message</span>
          <input required placeholder="Your name" aria-label="Your name"/>
          <input required type="email" placeholder="Your email" aria-label="Your email"/>
          <textarea required rows={4} placeholder="What do you want to learn or build?" aria-label="Message"/>
          <button className="btn btn-accent" type="submit">Send →</button>
          {sent&&<p role="status" style={{color:"var(--amber)",lineHeight:1.6}}>Form is not connected to email yet — please WhatsApp me instead, I&apos;ll reply fast.</p>}
        </form>
      </div>
      <ModelViewer src="/models/sahed-emblem.glb" className="footer-emblem"/>
      <div className="giant-sahed" aria-hidden="true">SAHED</div>
      <div className="footer-links">
        <span>ツ Şªн६đ · Md Golam Rosul Khan · Bogura</span>
        <span className="mono">Learn it · Build it · Launch it</span>
        <span>© {new Date().getFullYear()} itzsahed.cv</span>
      </div>
    </div></footer>

    {certOpen!==null&&createPortal(
      <div className="cert-viewer" role="dialog" aria-modal="true" aria-label={certs[certOpen][1]} onClick={()=>setCertOpen(null)}>
        <div className="cert-viewer-box" onClick={e=>e.stopPropagation()}>
          <div className="cert-viewer-head"><span className="mono">{certOpen+1} / {certs.length} — Original copy</span>
          <button onClick={()=>setCertOpen(null)} aria-label="Close certificate viewer">✕</button></div>
          <img src={certs[certOpen][0]} alt={certs[certOpen][1]}/>
          <strong>{certs[certOpen][1]}</strong>
          <div className="cert-viewer-actions">
            <button onClick={()=>setCertOpen((certOpen+certs.length-1)%certs.length)}>← Prev</button>
            <a href={certs[certOpen][0]} target="_blank" rel="noreferrer">Open original ↗</a>
            <button onClick={()=>setCertOpen((certOpen+1)%certs.length)}>Next →</button>
          </div>
        </div>
      </div>,document.body)}
    <a className="wa-float" href={WA} target="_blank" rel="noreferrer" aria-label="Message on WhatsApp">✆</a>
    {top&&<button className="top-btn" aria-label="Back to top" onClick={()=>lenisRef.current?lenisRef.current.scrollTo(0,{duration:1.4}):window.scrollTo({top:0,behavior:"smooth"})}>↑</button>}
    {menu&&createPortal(
      <div className="menu-drawer" role="dialog" aria-modal="true" aria-label="Menu" onClick={()=>setMenu(false)}>
        <div className="menu-panel" onClick={e=>e.stopPropagation()}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <span className="mono">Menu — Files</span>
            <button onClick={()=>setMenu(false)} aria-label="Close menu" style={{background:"none",border:"1px solid rgba(255,255,255,.4)",color:"#fff",borderRadius:"50%",width:42,height:42}}>✕</button>
          </div>
          <div style={{marginTop:26}}>
            <a className="big" href="#top" onClick={e=>{e.preventDefault();setMenu(false);lenisRef.current?lenisRef.current.scrollTo(0,{duration:1.2}):window.scrollTo({top:0,behavior:"smooth"})}}><small className="mono" style={{color:"var(--amber)"}}>000</small>Home</a>
            {chapters.map(([id,label],i)=><a key={id} className="big" href={"#"+id} onClick={e=>{e.preventDefault();go(id)}}>
              <small className="mono" style={{color:"var(--amber)"}}>00{i+1}</small>{label}</a>)}
          </div>
          <p className="mono" style={{marginTop:30,opacity:.7}}>Bogura · 24.84°N 89.37°E</p>
          <a className="btn btn-accent" href={WA} target="_blank" rel="noreferrer">WhatsApp me</a>
        </div>
      </div>,document.body)}
  </div>;
}
