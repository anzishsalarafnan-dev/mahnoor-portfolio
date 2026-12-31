"use client";
import { useEffect } from "react";

function freeze(source: Element, copy: HTMLElement) {
  const style = getComputedStyle(source);
  for (const name of Array.from(style)) copy.style.setProperty(name, style.getPropertyValue(name));
  Array.from(source.children).forEach((child, i) => freeze(child, copy.children[i] as HTMLElement));
}

export default function Shatter() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let busy = false;

    const shatter = (e: MouseEvent) => {
      const target = e.target as Element;
      const card = target.closest<HTMLElement>("article, .layer, .tool-shot");
      if (busy || !card || target.closest("a, button, input, iframe")) return;
      busy = true;
      const r = card.getBoundingClientRect();
      const base = card.cloneNode(true) as HTMLElement;
      freeze(card, base);
      Object.assign(base.style, { position: "fixed", left: r.left + "px", top: r.top + "px", width: r.width + "px",
        height: r.height + "px", margin: "0", zIndex: "80", pointerEvents: "none", animation: "none",
        transition: "none", transform: "none", translate: "none", scale: "none", opacity: "1" });

      const cols = 7, rows = 5;
      const points = Array.from({ length: rows + 1 }, (_, y) => Array.from({ length: cols + 1 }, (_, x) => [
        (x + (x > 0 && x < cols ? Math.random() - 0.5 : 0)) * (100 / cols),
        (y + (y > 0 && y < rows ? Math.random() - 0.5 : 0)) * (100 / rows),
      ]));
      const done: Promise<unknown>[] = [];
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          const a = points[y][x], b = points[y][x + 1], c = points[y + 1][x + 1], d = points[y + 1][x];
          for (const tri of [[a, b, d], [b, c, d]]) {
            const piece = base.cloneNode(true) as HTMLElement;
            piece.style.clipPath = `polygon(${tri.map((p) => `${p[0]}% ${p[1]}%`).join(",")})`;
            const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
            piece.style.transformOrigin = `${cx}% ${cy}%`;
            document.body.append(piece);
            const out = `translate(${(cx - 50) * 6 + (Math.random() - 0.5) * 120}px, ${(cy - 50) * 5 + (Math.random() - 0.5) * 120}px) ` +
              `rotate3d(${Math.random()}, ${Math.random()}, ${Math.random()}, ${Math.random() * 360 - 180}deg)`;
            const run = piece.animate(
              [{ transform: "none" }, { transform: out, filter: "brightness(1.5)", offset: 0.4 },
               { transform: out, filter: "brightness(1.2)", offset: 0.55 }, { transform: "none" }],
              { duration: 2400, easing: "ease-in-out" });
            done.push(run.finished.finally(() => piece.remove()));
          }
        }
      card.style.visibility = "hidden";
      Promise.allSettled(done).then(() => {
        card.style.visibility = "";
        card.classList.toggle("reborn");
        busy = false;
      });
    };

    document.addEventListener("click", shatter);
    return () => document.removeEventListener("click", shatter);
  }, []);
  return null;
}
