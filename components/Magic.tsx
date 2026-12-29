"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

function Ripple() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let last = 0;
    const wave = (e: PointerEvent) => {
      if (e.timeStamp - last < 90) return;
      last = e.timeStamp;
      const d = document.createElement("i");
      d.className = "ripple";
      d.style.left = e.clientX + "px";
      d.style.top = e.clientY + "px";
      d.onanimationend = () => d.remove();
      document.body.append(d);
    };
    window.addEventListener("pointermove", wave);
    window.addEventListener("pointerdown", wave);
    return () => {
      window.removeEventListener("pointermove", wave);
      window.removeEventListener("pointerdown", wave);
    };
  }, []);
  return null;
}

function Portal() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const scale = useTransform(p, [0, 0.7], [1, 30]);
  const fade = useTransform(p, [0.5, 0.7], [1, 0]);
  const clip = useTransform(p, [0.35, 0.85], ["circle(0% at 50% 50%)", "circle(100% at 50% 50%)"]);
  return (
    <div ref={ref} className="portal">
      <div className="portal-stage">
        <motion.b style={{ scale, opacity: fade }}>MAHNOOR</motion.b>
        <motion.div className="world" style={{ clipPath: clip }}>
          <h3>Welcome to my world</h3>
          <p>Cyber Security · Agentic AI · Machine Learning</p>
        </motion.div>
      </div>
    </div>
  );
}

function HeadControl() {
  const [on, setOn] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!on) return;
    let stop = false, frame = 0, stream: MediaStream | undefined, close = () => {};
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    (async () => {
      try {
        setNote("Starting camera...");
        stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } });
        if (stop) return stream.getTracks().forEach((t) => t.stop());
        video.srcObject = stream;
        await video.play();
        const { FilesetResolver, FaceDetector } = await import("@mediapipe/tasks-vision");
        const files = await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm");
        const face = await FaceDetector.createFromOptions(files, {
          baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite" },
          runningMode: "VIDEO",
        });
        if (stop) return face.close();
        close = () => face.close();
        setNote("Move your head left and right");
        let smooth = 0;
        const tick = () => {
          const box = face.detectForVideo(video, performance.now()).detections[0]?.boundingBox;
          if (box) {
            const x = 0.5 - (box.originX + box.width / 2) / video.videoWidth;
            smooth += (x - smooth) * 0.2;
            document.documentElement.style.setProperty("--head", `${smooth * 50}deg`);
          }
          frame = requestAnimationFrame(tick);
        };
        tick();
      } catch {
        setNote("Camera could not start");
      }
    })();
    return () => {
      stop = true;
      cancelAnimationFrame(frame);
      close();
      stream?.getTracks().forEach((t) => t.stop());
      document.documentElement.style.removeProperty("--head");
      setNote("");
    };
  }, [on]);

  return (
    <div className="head-control">
      <button onClick={() => setOn(!on)}>{on ? "Stop camera" : "Control with your head"}</button>
      <small>{note || "Optional. Video stays on your device."}</small>
    </div>
  );
}

export default function Magic() {
  return <><Ripple /><HeadControl /><Portal /></>;
}
