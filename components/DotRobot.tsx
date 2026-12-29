"use client";
import { useEffect, useRef } from "react";

type Dot = { x: number; y: number; z: number; gold: boolean; ox: number; oy: number; vx: number; vy: number };

function model() {
  const dots: Dot[] = [];
  const add = (x: number, y: number, z: number, gold = false) =>
    dots.push({ x, y, z, gold, ox: 0, oy: 0, vx: 0, vy: 0 });
  // hood
  for (let i = 0; i < 5600; i++) {
    const v = 1 - (2 * (i + 0.5)) / 5600, r = Math.sqrt(1 - v * v), t = i * 2.39996;
    const x = 62 * r * Math.cos(t), z = 58 * r * Math.sin(t);
    let y = -50 + 75 * v;
    if (v < -0.6) y -= (-v - 0.6) * 28;
    const face = z > 0 && (x / 40) ** 2 + ((y + 42) / 52) ** 2 < 1;
    if (!face && y < 12 && z > -14) add(x, y, z);
  }
  // hood edge
  for (let i = 0; i < 260; i++) {
    const t = (i / 260) * Math.PI * 2, x = 41 * Math.cos(t), y = -42 + 53 * Math.sin(t);
    const z = 58 * Math.sqrt(Math.max(0, 1 - (x / 62) ** 2 - ((y + 50) / 75) ** 2));
    add(x, y, z + 2); add(x * 1.06, -42 + (y + 42) * 1.05, z);
  }
  // shoulders
  for (let row = 0; row < 46; row++) {
    const t = row / 45, y = 10 + t * 112, a = 48 + 62 * Math.sqrt(t), b = 36 + 16 * t;
    for (let k = 0; k < 110; k++) {
      const th = ((k + (row % 2) / 2) / 110) * Math.PI * 2, x = a * Math.cos(th), z = b * Math.sin(th);
      if (z > -6 && !(Math.abs(x) < 66 && y > 44)) add(x, y, z);
    }
  }
  // eyes
  for (const side of [-1, 1])
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 5; j++) {
        const u = i / 11;
        add(side * (8 + 20 * u), -46 - 9 * u + j * 1.6 * (0.4 + 0.6 * Math.sin(Math.PI * u)), 30, true);
      }
  // laptop screen
  for (let y = 48; y <= 114; y += 3)
    for (let x = -58; x <= 58; x += 3) add(x, y, 68, Math.abs(x) > 54 || y < 52 || y > 110);
  const line = (x1: number, y1: number, x2: number, y2: number) => {
    for (let i = 0; i < 22; i++)
      for (const w of [0, 2, 4]) add(x1 + ((x2 - x1) * i) / 21 + w, y1 + ((y2 - y1) * i) / 21, 72, true);
  };
  line(-24, 68, -8, 81); line(-8, 81, -24, 94); line(2, 94, 24, 94);
  // keyboard
  for (let i = 0; i < 46; i++)
    for (let j = 0; j < 8; j++) add(-68 + i * 3, 119, 68 + j * 4);
  return dots;
}

export default function DotRobot() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dots = model().filter((_, i) => window.innerWidth > 800 || i % 3 === 0);
    const mouse = { x: -999, y: -999 };
    let frame = 0, turn = 0, w = 0, h = 0;

    const size = () => {
      const ratio = window.devicePixelRatio || 1;
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * ratio; canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, w, h);
      const target = mouse.x < 0 ? 0 : (mouse.x / w - 0.5) * 0.6;
      turn += (target - turn) * 0.05;
      const ry = still ? -0.3 : -0.2 + Math.sin(time / 2500) * 0.2 + turn;
      const cos = Math.cos(ry), sin = Math.sin(ry);
      const scale = Math.min(w / 270, (h * 0.9) / 260);
      const cx = w > 800 ? w * 0.73 : w / 2, cy = h * 0.54;
      for (const d of dots) {
        const X = d.x * cos + d.z * sin, Z = -d.x * sin + d.z * cos, k = 520 / (520 - Z);
        const px = cx + X * k * scale, py = cy + d.y * k * scale;
        const dx = px + d.ox - mouse.x, dy = py + d.oy - mouse.y, dist = Math.hypot(dx, dy) || 1;
        if (!still && dist < 80) {
          d.vx += (dx / dist) * (80 - dist) * 0.05;
          d.vy += (dy / dist) * (80 - dist) * 0.05;
        }
        d.vx = (d.vx - d.ox * 0.025) * 0.85; d.vy = (d.vy - d.oy * 0.025) * 0.85;
        d.ox += d.vx; d.oy += d.vy;
        const depth = Math.min(1, Math.max(0, (Z + 70) / 150));
        ctx.globalAlpha = d.gold ? 1 : 0.3 + 0.7 * depth;
        ctx.fillStyle = d.gold ? "#b8902f" : "#0b5d3b";
        const s = 1.1 + depth * 0.9;
        ctx.fillRect(px + d.ox, py + d.oy, s, s);
      }
      if (!still) frame = requestAnimationFrame(draw);
    };

    const move = (e: PointerEvent) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const leave = () => { mouse.x = -999; mouse.y = -999; };
    const resize = () => { size(); if (still) draw(0); };
    size(); draw(0);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", leave);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", leave);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <canvas ref={ref} className="dot-robot" aria-hidden="true" style={{ width: "100%", height: "100%" }} />;
}
