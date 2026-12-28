"use client";
import { useEffect, useState } from "react";

export default function ResumeButton() {
  const [url, setUrl] = useState("");
  useEffect(() => {
    fetch("/api/resume").then((r) => r.json()).then((d) => setUrl(d.url)).catch(() => {});
  }, []);
  return url ? <a className="btn" href={url}>Download resume</a> : null;
}
