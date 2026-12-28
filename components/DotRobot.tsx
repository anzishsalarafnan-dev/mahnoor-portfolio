"use client";
import { useEffect, useRef } from "react";

const GREEN = "#0b5d3b", GOLD = "#c8a046";

function hacker(a: CanvasRenderingContext2D) {
  const fill = (d: string, color: string) => { a.fillStyle = color; a.fill(new Path2D(d)); };
  const cut = (d: string) => { a.globalCompositeOperation = "destination-out"; fill(d, "#000"); a.globalCompositeOperation = "source-over"; };
  fill("M100 4C55 8 40 45 40 85C40 110 32 124 20 138C60 160 140 160 180 138C168 124 160 110 160 85C160 45 145 8 100 4Z", GREEN);
  fill("M20 143C8 158 3 190 2 238L198 238C197 190 192 158 180 143C140 166 60 166 20 143Z", GREEN);
  cut("M100 30C74 34 64 58 66 86C68 112 86 132 100 136C114 132 132 112 134 86C136 58 126 34 100 30Z");
  fill("M74 72L95 82L92 90L77 85Z M126 72L105 82L108 90L123 85Z M84 108L100 113L116 108L100 119Z", GOLD);
  cut("M40 164H160V232H40Z");
  fill("M46 170H154V226H46Z M28 231H172V238H28Z", GREEN);
  fill("M80 188L86 182L102 198L86 214L80 208L90 198Z M102 205H122V212H102Z", GOLD);
}

export default function DotRobot() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: -999, y: -999 };
    let dots: { x: number; y: number; hx: number; hy: number; vx: number; vy: number; c: string }[] = [];
    let frame = 0;

    function build() {
      const w = (canvas.width = window.innerWidth);
      const h = (canvas.height = window.innerHeight);
      const art = document.createElement("canvas");
      art.width = 200; art.height = 240;
      const a = art.getContext("2d")!;
      hacker(a);
      const px = a.getImageData(0, 0, 200, 240).data;
      const size = Math.min(w * 0.95, h * 0.88) / 240;
      const left = w > 800 ? w * 0.74 - 100 * size : w / 2 - 100 * size;
      const top = h - 240 * size;
      dots = [];
      for (let y = 0; y < 240; y += 2.5)
        for (let x = 0; x < 200; x += 2.5) {
          const i = (Math.floor(y) * 200 + Math.floor(x)) * 4;
          if (px[i + 3] > 120)
            dots.push({ x: Math.random() * w, y: Math.random() * h, hx: left + x * size, hy: top + y * size,
              vx: 0, vy: 0, c: px[i] > 100 ? GOLD : GREEN });
        }
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const d of dots) {
        if (still) { d.x = d.hx; d.y = d.hy; }
        const dx = d.x - mouse.x, dy = d.y - mouse.y, dist = Math.hypot(dx, dy) || 1;
        if (!still && dist < 90) {
          const push = (90 - dist) / 16;
          d.vx += (dx / dist) * push; d.vy += (dy / dist) * push;
        }
        d.vx = (d.vx + (d.hx - d.x) * 0.025) * 0.85;
        d.vy = (d.vy + (d.hy - d.y) * 0.025) * 0.85;
        d.x += d.vx; d.y += d.vy;
        ctx.fillStyle = d.c;
        ctx.fillRect(d.x, d.y, 2.2, 2.2);
      }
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
