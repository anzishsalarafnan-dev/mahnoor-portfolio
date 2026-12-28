"use client";
import { useEffect, useRef } from "react";

export default function DotRobot() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: -999, y: -999 };
    let dots: { x: number; y: number; hx: number; hy: number; vx: number; vy: number }[] = [];
    let frame = 0;

    function build() {
      const w = (canvas.width = window.innerWidth);
      const h = (canvas.height = window.innerHeight);
      const art = document.createElement("canvas");
      art.width = 200; art.height = 240;
      const a = art.getContext("2d")!;
      a.beginPath(); a.moveTo(100, 5);
      a.bezierCurveTo(40, 10, 35, 80, 45, 125); a.lineTo(155, 125);
      a.bezierCurveTo(165, 80, 160, 10, 100, 5); a.fill();
      a.beginPath(); a.moveTo(45, 120); a.quadraticCurveTo(5, 140, 5, 235);
      a.lineTo(195, 235); a.quadraticCurveTo(195, 140, 155, 120); a.fill();
      a.globalCompositeOperation = "destination-out";
      a.beginPath(); a.ellipse(100, 75, 34, 46, 0, 0, Math.PI * 2); a.fill();
      a.fillRect(42, 162, 116, 66);
      a.globalCompositeOperation = "source-over";
      a.fillRect(78, 68, 16, 7); a.fillRect(106, 68, 16, 7);
      a.fillRect(50, 170, 100, 50);
      a.globalCompositeOperation = "destination-out";
      a.font = "bold 34px monospace"; a.fillText(">_", 80, 206);
      const pixels = a.getImageData(0, 0, 200, 240).data;
      const size = Math.min(w * 1.1, h * 0.98) / 240;
      const left = w > 800 ? w * 0.72 - 100 * size : w / 2 - 100 * size;
      const top = h / 2 - 120 * size;
      dots = [];
      for (let y = 0; y < 240; y += 3)
        for (let x = 0; x < 200; x += 3)
          if (pixels[(y * 200 + x) * 4 + 3] > 0) {
            const hx = left + x * size, hy = top + y * size;
            dots.push({ x: Math.random() * w, y: Math.random() * h, hx, hy, vx: 0, vy: 0 });
          }
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      dots.forEach((d, i) => {
        if (still) { d.x = d.hx; d.y = d.hy; }
        const dx = d.x - mouse.x, dy = d.y - mouse.y, dist = Math.hypot(dx, dy) || 1;
        if (!still && dist < 110) {
          const push = (110 - dist) / 18;
          d.vx += (dx / dist) * push; d.vy += (dy / dist) * push;
        }
        d.vx = (d.vx + (d.hx - d.x) * 0.02) * 0.86;
        d.vy = (d.vy + (d.hy - d.y) * 0.02) * 0.86;
        d.x += d.vx; d.y += d.vy;
        ctx.fillStyle = i % 5 === 0 ? "#a8843f" : "#0b5d3b";
        ctx.beginPath(); ctx.arc(d.x, d.y, 1.1, 0, Math.PI * 2); ctx.fill();
      });
      frame = requestAnimationFrame(draw);
    }

    const move = (e: PointerEvent) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const leave = () => { mouse.x = -999; mouse.y = -999; };
    build(); draw();
    window.addEventListener("resize", build);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", move);
    window.addEventListener("pointerup", leave);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", build);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      window.removeEventListener("pointerup", leave);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <canvas ref={ref} className="dot-robot" aria-hidden="true" />;
}
