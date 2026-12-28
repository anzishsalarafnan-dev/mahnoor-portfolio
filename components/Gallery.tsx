"use client";
import { useEffect, useState } from "react";
import type { Photo } from "@/lib/gallery";

export default function Gallery() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  useEffect(() => {
    fetch("/api/gallery").then((r) => r.json()).then(setPhotos).catch(() => {});
  }, []);
  return (
    <section id="gallery">
      <h2>Work Gallery</h2>
      {photos.length === 0 && <p>Photos coming soon.</p>}
      <div className="grid">
        {photos.map((p) => (
          <article key={p.data}>
            <img src={p.image} alt={p.caption || "Work photo"} />
            <p>{p.caption}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
