"use client";
import { useEffect, useState } from "react";

const answers: Record<string, string> = {
  whoami: "Mahnoor Asif. Cyber security, agentic AI and ML learner.",
  skills: "Kali Linux, Nmap, Wireshark, Burp Suite, Python, Pandas, Scikit-learn.",
  projects: "BREACHX, AI Agency and machine learning experiments.",
  soft: "Communication, teaching, teamwork, problem-solving.",
};

export default function Terminal() {
  const [cmd, setCmd] = useState("whoami");
  const [n, setN] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setN((v) => v + 1), 30);
    return () => clearInterval(t);
  }, [cmd]);

  return (
    <div className="shell">
      <div className="shell-top"><i /><i /><i /> mahnoor@kali</div>
      <p>$ {cmd}</p>
      <p className="out">{answers[cmd].slice(0, n)}<b>▋</b></p>
      <div>
        {Object.keys(answers).map((k) => (
          <button key={k} onClick={() => { setCmd(k); setN(0); }}>{k}</button>
        ))}
      </div>
    </div>
  );
}
