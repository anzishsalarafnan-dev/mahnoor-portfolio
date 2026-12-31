"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export default function PortalZoom() {
  const ref = useRef<HTMLDivElement>(null);
  const letter = useRef<HTMLSpanElement>(null);
  const [origin, setOrigin] = useState("50% 50%");
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const scale = useTransform(p, [0, 0.7], [1, 34]);
  const fade = useTransform(p, [0.5, 0.7], [1, 0]);
  const clip = useTransform(p, [0.3, 0.8], ["circle(0% at 50% 50%)", "circle(100% at 50% 50%)"]);

  useEffect(() => {
    const measure = () => {
      const o = letter.current;
      if (o) setOrigin(`${o.offsetLeft + o.offsetWidth / 2}px 50%`);
    };
    measure();
    document.fonts.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  return (
    <div ref={ref} className="portal">
      <div className="portal-stage">
        <motion.b className="zoom-word" style={{ scale, opacity: fade, transformOrigin: origin }}>
          PR<span ref={letter}>O</span>JECTS
        </motion.b>
        <motion.div className="world" style={{ clipPath: clip }}>
          <h3>Things I build</h3>
          <p>Security · AI · Machine Learning</p>
        </motion.div>
      </div>
    </div>
  );
}
