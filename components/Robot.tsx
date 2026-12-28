"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

export default function Robot() {
  const box = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const [eye, setEye] = useState({ x: 0, y: 0 });
  const [happy, setHappy] = useState(false);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (glow.current) glow.current.style.transform = `translate(${e.clientX - 150}px, ${e.clientY - 150}px)`;
      const r = box.current?.getBoundingClientRect();
      if (!r) return;
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      const d = Math.hypot(x, y) || 1;
      setEye({ x: (x / d) * 7, y: (y / d) * 7 });
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  return (
    <div className="robot-area">
      <div ref={glow} className="glow" />
      <motion.div ref={box} className="robot" drag dragSnapToOrigin
        whileHover={{ scale: 1.08, rotate: 3 }} whileDrag={{ scale: 1.15, rotate: -8 }}
        onHoverStart={() => setHappy(true)} onHoverEnd={() => setHappy(false)}>
        <svg viewBox="0 0 200 210" role="img" aria-label="Friendly robot">
          <path d="M100 38V14" stroke="#a8843f" strokeWidth="6" />
          <circle className="signal" cx="100" cy="14" r="9" fill="#a8843f" />
          <rect x="30" y="38" width="140" height="105" rx="36" fill="#0b5d3b" />
          <rect x="48" y="58" width="104" height="65" rx="26" fill="#fbf7ee" />
          <circle cx={75 + eye.x} cy={84 + eye.y} r="10" fill="#083d29" />
          <circle cx={125 + eye.x} cy={84 + eye.y} r="10" fill="#083d29" />
          <path d={happy ? "M78 101q22 24 44 0" : "M82 106h36"} stroke="#a8843f" strokeWidth="6" fill="none" strokeLinecap="round" />
          <rect x="55" y="150" width="90" height="55" rx="22" fill="#0b5d3b" />
          <circle cx="100" cy="177" r="10" fill="#e6c981" className="signal" />
        </svg>
      </motion.div>
      <p>{happy ? "Hello! Drag me around 🤖" : "Move your cursor, I am watching"}</p>
    </div>
  );
}
