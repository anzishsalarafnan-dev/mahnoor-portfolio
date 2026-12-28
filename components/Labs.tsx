"use client";
import { useEffect, useState } from "react";
import type { Lab } from "@/lib/labs";

export default function Labs() {
  const [labs, setLabs] = useState<Lab[]>([]);
  useEffect(() => {
    fetch("/api/labs").then((r) => r.json()).then(setLabs).catch(() => {});
  }, []);
  return (
    <section id="labs">
      <h2>Labs &amp; Badges</h2>
      {labs.length === 0 && <p>Badges coming soon.</p>}
      <div className="grid">
        {labs.map((l) => (
          <article key={l.data} className="badge">
            {l.image && <img src={l.image} alt={l.title || "Lab badge"} />}
            <h3>{l.title}</h3>
            {l.link && <a className="btn" href={l.link} target="_blank" rel="noreferrer">View badge</a>}
          </article>
        ))}
      </div>
    </section>
  );
}
