"use client";
import { useEffect, useState } from "react";
import type { Project } from "@/lib/projects";

export default function Projects() {
  const [items, setItems] = useState<Project[]>([]);
  useEffect(() => {
    fetch("/api/projects").then((r) => r.json()).then(setItems).catch(() => {});
  }, []);
  return (
    <section id="projects">
      <h2>Projects</h2>
      {items.length === 0 && <p>Projects coming soon.</p>}
      <div className="grid">
        {items.map((p) => (
          <article key={p.data}>
            {p.image && <img src={p.image} alt={p.title} />}
            <h3>{p.title}</h3>
            <p>{p.text}</p>
            {p.github && <a className="btn" href={p.github} target="_blank" rel="noreferrer">GitHub</a>}{" "}
            {p.live && <a className="btn" href={p.live} target="_blank" rel="noreferrer">Live demo</a>}
          </article>
        ))}
      </div>
    </section>
  );
}
