"use client";
import { useEffect, useState } from "react";
import type { Cert } from "@/lib/certs";

export default function Certificates() {
  const [certs, setCerts] = useState<Cert[]>([]);
  useEffect(() => {
    fetch("/api/certificates").then((r) => r.json()).then((d: Cert[]) => setCerts(d.reverse())).catch(() => {});
  }, []);
  return (
    <section id="certificates">
      <h2>Certificates</h2>
      {certs.length === 0 && <p>Certificates coming soon.</p>}
      <div className="grid">
        {certs.map((c) => (
          <article key={c.data}>
            {c.image && (c.image.includes(".pdf")
              ? <iframe src={c.image} title={c.title || "Certificate"} width="100%" height="220" />
              : <img src={c.image} alt={c.title || "Certificate"} />)}
            <h3>{c.title}</h3>
            <p>{c.issuer}</p>
            {c.image.includes(".pdf") && <a className="btn" href={c.image} target="_blank" rel="noreferrer">Open PDF</a>}{" "}
            {c.link && <a className="btn" href={c.link} target="_blank" rel="noreferrer">Show credential</a>}
          </article>
        ))}
      </div>
    </section>
  );
}
