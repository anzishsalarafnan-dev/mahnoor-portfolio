"use client";
import { useEffect, useRef } from "react";
import { motion, useInView, useScroll, useTransform, MotionValue } from "framer-motion";
import { User, Shield, Brain, Users } from "lucide-react";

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

const cards = [["Kali Linux", "Security"], ["Nmap", "Security"], ["Wireshark", "Security"], ["Burp Suite", "Security"], ["Python", "AI and ML"],
  ["Pandas", "AI and ML"], ["Scikit-learn", "AI and ML"], ["LLMs", "AI and ML"], ["Agentic AI", "Learning"], ["Teaching", "Soft skill"]];

function Gravity() {
  const box = useRef<HTMLDivElement>(null);
  const api = useRef({ drop: () => {}, reset: () => {} });
  useEffect(() => {
    const el = box.current!;
    const items = Array.from(el.querySelectorAll<HTMLElement>(".gcard"));
    const b = items.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, free: false, held: false, moved: 0 }));
    let frame = 0, px = 0, py = 0;
    const reset = () => {
      const w = items[0].offsetWidth + 12, cols = Math.max(1, Math.floor((el.clientWidth - 12) / w));
      const count = Math.min(cols, 5), left = (el.clientWidth - count * w + 12) / 2;
      b.forEach((o, i) => Object.assign(o, { x: left + (i % count) * w, y: (el.querySelector<HTMLElement>(".gbar")?.offsetHeight ?? 72) + 8 + Math.floor(i / count) * 66,
        vx: 0, vy: 0, free: false, held: false }));
    };
    const drop = () => b.forEach((o, i) => { o.free = true; o.vx = (i % 5) - 2; o.vy = -(i % 3) * 2; });
    api.current = { drop, reset };
    const tick = () => {
      b.forEach((o, i) => {
        const s = items[i], maxX = el.clientWidth - s.offsetWidth, maxY = el.clientHeight - s.offsetHeight - 8;
        if (o.free && !o.held) {
          o.vy += 0.9; o.x += o.vx; o.y += o.vy; o.vx *= 0.985;
          if (o.y > maxY) { o.y = maxY; o.vy = o.vy > 3 ? -o.vy * 0.55 : 0; o.vx *= 0.9; }
          if (o.x < 0 || o.x > maxX) { o.x = Math.max(0, Math.min(maxX, o.x)); o.vx *= -0.7; }
          b.forEach((q, j) => {
            if (i === j || !q.free) return;
            const ox = s.offsetWidth - Math.abs(o.x - q.x), oy = s.offsetHeight - Math.abs(o.y - q.y);
            if (ox <= 0 || oy <= 0) return;
            if (ox < oy) { o.x += (o.x < q.x ? -ox : ox) / 2; o.vx *= 0.6; }
            else if (o.y < q.y) { o.y -= oy; o.vy = Math.min(o.vy, 0); }
          });
        }
        s.style.transform = `translate(${o.x}px, ${o.y}px) rotate(${o.free ? o.vx * 1.5 : 0}deg)`;
      });
      frame = requestAnimationFrame(tick);
    };
    items.forEach((s, i) => {
      s.onpointerdown = (e) => { s.setPointerCapture(e.pointerId); b[i].held = true; b[i].moved = 0; px = e.clientX; py = e.clientY; };
      s.onpointermove = (e) => {
        const o = b[i];
        if (!o.held) return;
        o.vx = (e.clientX - px) * 1.3; o.vy = (e.clientY - py) * 1.3;
        o.x += e.clientX - px; o.y += e.clientY - py;
        o.moved += Math.abs(e.clientX - px) + Math.abs(e.clientY - py);
        px = e.clientX; py = e.clientY;
      };
      s.onpointerup = s.onpointercancel = () => {
        const o = b[i];
        o.held = false; o.free = true;
        if (o.moved < 6) { o.vy = -7; o.vx = (i % 2 ? 1 : -1) * 3; }
      };
    });
    reset(); tick();
    window.addEventListener("resize", reset);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("resize", reset); };
  }, []);
  return (
    <div ref={box} className="gravity">
      <div className="gbar">
        <b>Skills Toolkit</b>
        <button onClick={() => api.current.drop()}>Drop all</button>
        <button onClick={() => api.current.reset()}>Arrange</button>
      </div>
      {cards.map(([name, kind]) => <div className="gcard" key={name}><b>{name}</b><small>{kind}</small></div>)}
    </div>
  );
}

const layers = [
  { name: "Mahnoor", text: "Portfolio core", Icon: User, tags: ["Self-learner", "Projects", "Teaching"] },
  { name: "Cyber Security", text: "Security tools and fundamentals", Icon: Shield, tags: ["Kali Linux", "Nmap", "Burp Suite"] },
  { name: "AI and ML", text: "Models, data and agents", Icon: Brain, tags: ["Python", "LLMs", "Scikit-learn"] },
  { name: "Soft Skills", text: "Working with people", Icon: Users, tags: ["Communication", "Mentoring", "Teamwork"] },
];

function Layer({ p, i }: { p: MotionValue<number>; i: number }) {
  const y = useTransform(p, [0, 0.12, 0.9, 1], [i * 10, (i - 1.5) * (typeof window !== "undefined" && window.innerWidth < 700 ? 96 : 132), (i - 1.5) * (typeof window !== "undefined" && window.innerWidth < 700 ? 96 : 132), i * 10]);
  const { name, text, Icon, tags } = layers[i];
  return (
    <motion.div className="layer" style={{ y, zIndex: 4 - i }}>
      <span className="licon"><Icon size={28} /></span>
      <div><b>{name}</b><small>{text}</small></div>
      <ul>{tags.map((t) => <li key={t}>{t}</li>)}</ul>
    </motion.div>
  );
}

function Exploded() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "end end"] });
  return (
    <div ref={ref} className="exploded">
      <div className="stage">
        {layers.map((l, i) => <Layer key={l.name} p={scrollYProgress} i={i} />)}
      </div>
    </div>
  );
}

export default function Showcase() {
  return <><XRay /><Gravity /><Exploded /></>;
}
