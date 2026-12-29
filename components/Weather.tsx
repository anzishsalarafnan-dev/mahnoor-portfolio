"use client";
import { useEffect, useState } from "react";

type Sky = { city?: string; temp?: number; code?: number; day?: boolean };

export default function Weather() {
  const [live, setLive] = useState<Sky>({});
  const [mode, setMode] = useState("live");

  useEffect(() => {
    const load = () => fetch("/api/weather").then((r) => r.json()).then(setLive).catch(() => {});
    load();
    const t = setInterval(load, 15 * 60 * 1000);
    return () => clearInterval(t);
  }, []);

  const code = live.code ?? 0;
  const hour = new Date().getHours();
  const day = mode === "live" ? live.day ?? (hour >= 6 && hour < 18) : mode !== "night";
  const rain = mode === "rain" || (mode === "live" && ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95));
  const snow = mode === "live" && ((code >= 71 && code <= 77) || code === 85 || code === 86);

  useEffect(() => {
    document.documentElement.classList.toggle("rainy", rain);
  }, [rain]);

  return (
    <>
      <div className={day ? "sky" : "sky night"} aria-hidden="true">
        <i className={day ? "sun" : "moon"} />
        {(rain || snow) && Array.from({ length: 40 }, (_, i) => (
          <b key={i} className={snow ? "flake" : "drop"}
            style={{ left: `${(i * 41) % 100}%`, animationDelay: `-${(i % 13) / 6}s` }} />
        ))}
        {rain && Array.from({ length: 16 }, (_, i) => (
          <s key={i} style={{ left: `${(i * 67) % 96}%`, top: `${(i * 43) % 90}%`, animationDelay: `-${i}s` }} />
        ))}
      </div>
      <div className="weather">
        <p>{live.temp !== undefined ? `${live.city} ${Math.round(live.temp)}°C` : "Live sky"}</p>
        {["live", "day", "night", "rain"].map((m) => (
          <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)}>{m}</button>
        ))}
      </div>
    </>
  );
}
