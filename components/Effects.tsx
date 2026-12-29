"use client";
import { useEffect } from "react";

export default function Effects() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timers: number[] = [];

    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      seen.unobserve(e.target);
      const node = e.target.firstChild;
      if (!node?.nodeValue) return;
      const text = node.nodeValue;
      let n = 0;
      const t = window.setInterval(() => {
        node.nodeValue = text.split("").map((c, i) =>
          i < n || c === " " ? c : "01#$%&<>/"[Math.floor(Math.random() * 9)]).join("");
        n += 0.5;
        if (n > text.length) { node.nodeValue = text; clearInterval(t); }
      }, 40);
      timers.push(t);
    }));
    document.querySelectorAll("h2").forEach((h) => seen.observe(h));

    let card: HTMLElement | null = null;
    const tilt = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const next = (e.target as Element).closest<HTMLElement>("article");
      if (card && card !== next) card.style.transform = "";
      card = next;
      if (!card) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(700px) rotateX(${-y * 14}deg) rotateY(${x * 14}deg) translateY(-8px)`;
    };

    const spark = (e: MouseEvent) => {
      for (let i = 0; i < 10; i++) {
        const s = document.createElement("i");
        s.className = "spark";
        s.style.left = e.clientX + "px";
        s.style.top = e.clientY + "px";
        s.style.setProperty("--x", Math.cos(i * 0.628) * 60 + "px");
        s.style.setProperty("--y", Math.sin(i * 0.628) * 60 + "px");
        document.body.append(s);
        timers.push(window.setTimeout(() => s.remove(), 700));
      }
    };

    document.addEventListener("pointermove", tilt);
    document.addEventListener("click", spark);
    return () => {
      seen.disconnect();
      timers.forEach(clearTimeout);
      document.removeEventListener("pointermove", tilt);
      document.removeEventListener("click", spark);
    };
  }, []);

  return (
    <>
      <div className="intro" aria-hidden="true"><p>&gt; ACCESS GRANTED_</p></div>
      <div className="progress" aria-hidden="true" />
    </>
  );
}
