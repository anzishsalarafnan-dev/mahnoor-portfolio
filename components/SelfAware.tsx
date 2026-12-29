"use client";
import { useEffect, useState } from "react";

export default function SelfAware() {
  const [run, setRun] = useState(0);
  const [text, setText] = useState("");
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try { if (run === 0 && sessionStorage.getItem("aware")) return; } catch {}
    let stop = false;
    const root = document.documentElement;
    const moves: Animation[] = [];
    const cursor = document.createElement("div");
    cursor.className = "ghost";
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const type = async (line: string) => {
      for (let i = 1; i <= line.length && !stop; i++) { setText(line.slice(0, i)); await wait(35); }
      await wait(600);
    };

    (async () => {
      window.scrollTo(0, 0);
      setOn(true);
      setText("");
      root.classList.add("boring");
      await wait(1800);
      if (stop) return;
      root.classList.add("glitch");
      await wait(700);
      root.classList.remove("glitch");
      await type("Ruko... yeh design bohat boring hai, main khud change karta hoon.");
      if (stop) return;
      document.body.append(cursor);
      let from = "translate(80vw, 80vh)";
      for (const el of Array.from(document.querySelectorAll<HTMLElement>("nav a, header .btn")).slice(0, 4)) {
        if (stop) return;
        const r = el.getBoundingClientRect();
        const to = `translate(${r.left + r.width / 2}px, ${r.top + r.height / 2}px)`;
        await cursor.animate([{ transform: from }, { transform: to }], { duration: 500, easing: "ease-in-out", fill: "forwards" }).finished;
        const side = Math.random() > 0.5 ? 1 : -1;
        moves.push(el.animate([{ translate: "0 0", rotate: "0deg" }, { translate: `${side * 100}vw -30vh`, rotate: `${side * 540}deg` }],
          { duration: 700, easing: "ease-in", fill: "forwards" }));
        from = to;
      }
      await type("Rebuilding... ho gaya ✨");
      if (stop) return;
      root.classList.add("glitch");
      await wait(500);
      finish();
    })();

    function finish() {
      stop = true;
      moves.forEach((m) => m.cancel());
      cursor.remove();
      root.classList.remove("boring", "glitch");
      setOn(false);
      try { sessionStorage.setItem("aware", "1"); } catch {}
    }
    const skip = () => finish();
    window.addEventListener("skip-aware", skip);
    return () => {
      window.removeEventListener("skip-aware", skip);
      stop = true;
      moves.forEach((m) => m.cancel());
      cursor.remove();
      root.classList.remove("boring", "glitch");
    };
  }, [run]);

  return on ? (
    <div className="aware">
      <p>&gt; {text}▋</p>
      <button onClick={() => window.dispatchEvent(new Event("skip-aware"))}>Skip</button>
    </div>
  ) : (
    <button className="replay" onClick={() => setRun((n) => n + 1)}>↻ Replay</button>
  );
}
