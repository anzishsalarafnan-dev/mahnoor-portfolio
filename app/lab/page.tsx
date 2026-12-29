"use client";
import { useEffect, useRef, useState } from "react";

const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const MODELS = "https://storage.googleapis.com/mediapipe-models/";

function Vision({ mode }: { mode: "hologram" | "body" }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [note, setNote] = useState("Starting camera...");

  useEffect(() => {
    const canvas = ref.current!, ctx = canvas.getContext("2d")!;
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    let stop = false, frame = 0, stream: MediaStream | undefined, close = () => {};
    let ax = 0.4, ay = 0, zoom = 1, last: { x: number; y: number } | null = null, spread = 0;
    const points = Array.from({ length: 700 }, (_, i) => {
      const v = 1 - (2 * (i + 0.5)) / 700, r = Math.sqrt(1 - v * v);
      return [r * Math.cos(i * 2.39996), v, r * Math.sin(i * 2.39996)];
    });

    const globe = () => {
      ay += 0.006;
      points.forEach(([x, y, z], i) => {
        const X = x * Math.cos(ay) + z * Math.sin(ay), Z = -x * Math.sin(ay) + z * Math.cos(ay);
        const Y = y * Math.cos(ax) - Z * Math.sin(ax), D = y * Math.sin(ax) + Z * Math.cos(ax);
        ctx.globalAlpha = 0.35 + (D + 1) * 0.32;
        ctx.fillStyle = i % 6 ? "#0b5d3b" : "#b8902f";
        ctx.fillRect(450 + X * 180 * zoom, 300 + Y * 180 * zoom, 3 + D, 3 + D);
      });
      ctx.globalAlpha = 1;
    };

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
        if (stop) return stream.getTracks().forEach((t) => t.stop());
        video.srcObject = stream;
        await video.play();
        const vision = await import("@mediapipe/tasks-vision");
        const files = await vision.FilesetResolver.forVisionTasks(WASM);
        if (mode === "hologram") {
          const hands = await vision.HandLandmarker.createFromOptions(files, {
            baseOptions: { modelAssetPath: MODELS + "hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task" },
            runningMode: "VIDEO", numHands: 2,
          });
          if (stop) return hands.close();
          close = () => hands.close();
          setNote("Pinch to rotate. Pinch with both hands to zoom.");
          const tick = () => {
            ctx.clearRect(0, 0, 900, 600);
            const found = hands.detectForVideo(video, performance.now()).landmarks;
            const pinches = found
              .filter((h) => Math.hypot(h[4].x - h[8].x, h[4].y - h[8].y) < 0.07)
              .map((h) => ({ x: (1 - h[8].x) * 900, y: h[8].y * 600 }));
            if (pinches.length === 2) {
              const d = Math.hypot(pinches[0].x - pinches[1].x, pinches[0].y - pinches[1].y);
              if (spread) zoom = Math.max(0.4, Math.min(1.6, (zoom * d) / spread));
              spread = d; last = null;
            } else {
              spread = 0;
              const p = pinches[0];
              if (p && last) { ay += (p.x - last.x) * 0.012; ax -= (p.y - last.y) * 0.012; }
              last = p ?? null;
            }
            globe();
            found.forEach((h) => [4, 8].forEach((i) => {
              ctx.beginPath();
              ctx.arc((1 - h[i].x) * 900, h[i].y * 600, 9, 0, 7);
              ctx.strokeStyle = "#b8902f";
              ctx.lineWidth = 3;
              ctx.stroke();
            }));
            frame = requestAnimationFrame(tick);
          };
          tick();
        } else {
          const body = await vision.ImageSegmenter.createFromOptions(files, {
            baseOptions: { modelAssetPath: MODELS + "image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite" },
            runningMode: "VIDEO", outputConfidenceMasks: true,
          });
          if (stop) return body.close();
          close = () => body.close();
          setNote("Move around: you are made of particles");
          const tick = () => {
            body.segmentForVideo(video, performance.now(), (result) => {
              const mask = result.confidenceMasks?.[0];
              if (!mask) return;
              const data = mask.getAsFloat32Array(), t = performance.now() / 400;
              ctx.clearRect(0, 0, 900, 600);
              for (let y = 0; y < 600; y += 7)
                for (let x = 0; x < 900; x += 7) {
                  const mx = Math.floor((1 - x / 900) * (mask.width - 1)), my = Math.floor((y / 600) * (mask.height - 1));
                  if (data[my * mask.width + mx] < 0.5) continue;
                  const wave = Math.sin(t + x / 60 + y / 45);
                  ctx.fillStyle = wave > 0.6 ? "#b8902f" : "#0b5d3b";
                  ctx.fillRect(x + wave * 4, y, 3 + wave, 3 + wave);
                }
            });
            frame = requestAnimationFrame(tick);
          };
          tick();
        }
      } catch {
        setNote("Camera or model could not start. Allow the camera and reload.");
      }
    })();
    return () => {
      stop = true;
      cancelAnimationFrame(frame);
      close();
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [mode]);

  return (<><p>{note}</p><canvas ref={ref} width={900} height={600} /></>);
}

function Galaxy() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!, gl = canvas.getContext("webgl");
    if (!gl) return;
    const count = window.innerWidth > 800 ? 200000 : 50000;
    const program = gl.createProgram()!;
    const shader = (type: number, code: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, code);
      gl.compileShader(s);
      gl.attachShader(program, s);
    };
    shader(gl.VERTEX_SHADER, `attribute vec3 a; uniform float t; uniform vec2 m; varying float g;
      void main() {
        float r = sqrt(a.x), ang = a.y * 6.2832 + t * (0.5 - r * 0.35) + r * 6.0;
        vec2 p = vec2(cos(ang), sin(ang) * 0.6) * r * 0.95;
        p += (a.z - 0.5) * 0.12 * vec2(sin(t + a.y * 20.0), cos(t + a.x * 20.0));
        vec2 d = p - m; float push = max(0.0, 0.35 - length(d));
        p += normalize(d + 0.001) * push;
        g = step(0.8, a.z) + push * 3.0;
        gl_Position = vec4(p, 0.0, 1.0); gl_PointSize = 1.5;
      }`);
    shader(gl.FRAGMENT_SHADER, `precision mediump float; varying float g;
      void main() { gl_FragColor = vec4(mix(vec3(0.04,0.36,0.23), vec3(0.72,0.56,0.18), min(g,1.0)), 0.8); }`);
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: count * 3 }, Math.random), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(program, "a");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    const time = gl.getUniformLocation(program, "t"), mouse = gl.getUniformLocation(program, "m");
    let mx = 9, my = 9, frame = 0;
    canvas.onpointermove = (e) => {
      const r = canvas.getBoundingClientRect();
      mx = ((e.clientX - r.left) / r.width) * 2 - 1;
      my = 1 - ((e.clientY - r.top) / r.height) * 2;
    };
    canvas.onpointerleave = () => { mx = 9; my = 9; };
    const draw = (now: number) => {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(time, now / 1000);
      gl.uniform2f(mouse, mx, my);
      gl.drawArrays(gl.POINTS, 0, count);
      frame = requestAnimationFrame(draw);
    };
    draw(0);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (<><p>Move your cursor or finger through the particles</p><canvas ref={ref} width={900} height={600} /></>);
}

export default function Lab() {
  const [tab, setTab] = useState("galaxy");
  return (
    <div className="lab">
      <a href="/">← Back to portfolio</a>
      <h2>Interactive Lab</h2>
      <div>
        {["galaxy", "hologram", "body"].map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>
      {tab === "galaxy" ? <Galaxy /> : <Vision key={tab} mode={tab as "hologram" | "body"} />}
      <small>Camera modes are optional. Video stays on your device.</small>
    </div>
  );
}
