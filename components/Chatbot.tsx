"use client";
import { useState } from "react";

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("");
  const [chat, setChat] = useState([{ me: false, text: "Hi! Ask me about Mahnoor, or anything else." }]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || busy) return;
    const next = [...chat, { me: true, text }];
    setChat(next); setText(""); setBusy(true);
    let reply = "Something went wrong. Please try again.";
    try {
      const r = await fetch("/api/chat", { method: "POST", body: JSON.stringify({ messages: next.slice(1) }) });
      reply = (await r.json()).reply;
    } catch {}
    setChat([...next, { me: false, text: reply }]); setBusy(false);
  }

  return (
    <div className="bot">
      {open && (
        <div className="panel">
          <div className="bar">✨ Mahnoor&apos;s Assistant</div>
          <div className="msgs">
            {chat.map((m, i) => <p key={i} className={m.me ? "me" : ""}>{m.text}</p>)}
            {busy && <p className="dots"><i /><i /><i /></p>}
          </div>
          <form onSubmit={send}>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a question" maxLength={500} />
            <button aria-label="Send">➤</button>
          </form>
        </div>
      )}
      <button className="fab" onClick={() => setOpen(!open)} aria-label="Chat">{open ? "✕" : "💬"}</button>
    </div>
  );
}
