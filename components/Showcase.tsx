"use client";
import { useEffect, useRef } from "react";
import { motion, useScroll, useTransform, MotionValue } from "framer-motion";

const tags = ["Kali Linux", "Python", "Nmap", "Agentic AI", "Wireshark", "Pandas", "Burp Suite", "LLMs", "Teaching", "ML"];

function XRay() {
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", e.clientX - r.left + "px");
    e.currentTarget.style.setProperty("--y", e.clientY - r.top + "px");
  };
  return (
    <div className="xray" onPointerMove={move} onPointerDown={move}>
      <p>Move your cursor or finger to scan</p>
      <div className="hidden-layer">
        <h3>&gt; identity decrypted</h3>
        <div>{tags.map((t) => <span key={t}>{t}</span>)}</div>
      </div>
    </div>
  );
}

function Gravity() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!;
    const items = Array.from(el.querySelectorAll<HTMLElement>("span"));
    const b = items.map((_, i) => ({ x: (i * 83) % Math.max(1, el.clientWidth - 110), y: -60 - i * 50, vx: (i % 3) - 1, vy: 0, held: false }));
    let frame = 0, on = false, px = 0, py = 0;
    const seen = new IntersectionObserver(([e]) => { on = e.isIntersecting; });
    seen.observe(el);
    const tick = () => {
      if (on) b.forEach((o, i) => {
        const s = items[i], maxX = el.clientWidth - s.offsetWidth, maxY = el.clientHeight - s.offsetHeight;
        if (!o.held) {
          o.vy += 0.5; o.x += o.vx; o.y += o.vy; o.vx *= 0.99;
          if (o.y > maxY) { o.y = maxY; o.vy *= -0.65; o.vx *= 0.95; }
          if (o.x < 0 || o.x > maxX) { o.x = Math.max(0, Math.min(maxX, o.x)); o.vx *= -0.8; }
        }
        s.style.transform = `translate(${o.x}px, ${o.y}px)`;
      });
      frame = requestAnimationFrame(tick);
    };
    tick();
    items.forEach((s, i) => {
      s.onpointerdown = (e) => { s.setPointerCapture(e.pointerId); b[i].held = true; px = e.clientX; py = e.clientY; };
      s.onpointermove = (e) => {
        if (!b[i].held) return;
        b[i].vx = e.clientX - px; b[i].vy = e.clientY - py;
        b[i].x += b[i].vx; b[i].y += b[i].vy; px = e.clientX; py = e.clientY;
      };
      s.onpointerup = s.onpointercancel = () => { b[i].held = false; };
    });
    return () => { cancelAnimationFrame(frame); seen.disconnect(); };
  }, []);
  return (
    <div ref={box} className="gravity">
      <p>Pick up a skill and throw it</p>
      {tags.map((t) => <span key={t}>{t}</span>)}
    </div>
  );
}

function Layer({ p, i, name, text }: { p: MotionValue<number>; i: number; name: string; text: string }) {
  const y = useTransform(p, [0.1, 0.5, 0.75, 0.95], [i * 8, (i - 1.5) * 120, (i - 1.5) * 120, i * 8]);
  return (
    <motion.div className="layer" style={{ y, zIndex: 4 - i }}>
      <b>{name}</b><small>{text}</small>
    </motion.div>
  );
}

function Exploded() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const layers = [["Mahnoor", "Portfolio core"], ["Cyber Security", "Kali Linux and tools"],
    ["AI and ML", "Python, LLMs, Scikit-learn"], ["Soft Skills", "Teaching and teamwork"]];
  return (
    <div ref={ref} className="exploded">
      <div className="stage">
        {layers.map(([name, text], i) => <Layer key={name} p={scrollYProgress} i={i} name={name} text={text} />)}
      </div>
    </div>
  );
}

export default function Showcase() {
  return <><XRay /><Gravity /><Exploded /></>;
}
