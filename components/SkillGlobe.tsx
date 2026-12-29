"use client";
import { useEffect, useRef } from "react";

const words = ["Kali Linux", "Python", "Nmap", "Agentic AI", "Wireshark", "Pandas", "Burp Suite", "LLMs",
  "Metasploit", "NumPy", "Linux", "Scikit-learn", "Networking", "TypeScript", "Teamwork", "Teaching",
  "Netcat", "ML", "Creativity", "Nikto"];

export default function SkillGlobe() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current!;
    const items = Array.from(el.children) as HTMLElement[];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ax = -0.3, ay = 0, vx = 0, vy = 0.006, last: { x: number; y: number } | null = null, frame = 0;

    const draw = () => {
      ay += vy; ax += vx;
      vx *= 0.95; vy += (0.006 - vy) * 0.03;
      const R = el.offsetWidth * 0.4;
      items.forEach((s, i) => {
        const v = 1 - (2 * (i + 0.5)) / items.length, r = Math.sqrt(1 - v * v), t = i * 2.39996;
        const x = r * Math.cos(t + ay), z0 = r * Math.sin(t + ay);
        const y = v * Math.cos(ax) - z0 * Math.sin(ax), z = v * Math.sin(ax) + z0 * Math.cos(ax);
        s.style.transform = `translate(-50%,-50%) translate(${x * R}px, ${y * R}px) scale(${0.7 + (z + 1) * 0.25})`;
        s.style.opacity = String(0.3 + (z + 1) * 0.35);
        s.style.zIndex = String(Math.round((z + 1) * 50));
      });
      if (!still) frame = requestAnimationFrame(draw);
    };

    const down = (e: PointerEvent) => { last = { x: e.clientX, y: e.clientY }; };
    const move = (e: PointerEvent) => {
      if (!last) return;
      vy = (e.clientX - last.x) * 0.004; vx = (e.clientY - last.y) * -0.002;
      last = { x: e.clientX, y: e.clientY };
    };
    const up = () => { last = null; };
    draw();
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);

  return <div ref={box} className="globe">{words.map((w) => <span key={w}>{w}</span>)}</div>;
}
