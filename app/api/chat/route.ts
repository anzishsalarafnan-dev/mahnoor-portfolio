import { getInfo } from "@/lib/info";
import { getCerts } from "@/lib/certs";
import { getProjects } from "@/lib/projects";

export async function POST(req: Request) {
  const { messages } = await req.json();
  const [info, certs, projects] = await Promise.all([getInfo(), getCerts(), getProjects()]);
  const system = `You are the friendly assistant on Mahnoor Asif's portfolio.
Reply in the visitor's language, briefly. Your main focus is Mahnoor. Answer general questions briefly, then offer to tell more about her.
About Mahnoor, use only the facts below. Never invent; say you don't know.
Do not disclose her degree title or private details.
Facts: undergraduate in a technology field. Skills: cyber security (Kali Linux, Nmap, Wireshark, Burp Suite),
agentic AI (learning), machine learning (Python, Pandas, Scikit-learn). Six months teaching grades 9 and 10.
More: ${info.map((i) => i.text).join("\n")}
Projects: ${JSON.stringify(projects.map(({ title, text, github, live }) => ({ title, text, github, live })))}
Certificates: ${JSON.stringify(certs.map(({ title, issuer, link }) => ({ title, issuer, link })))}`;

  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY ?? "" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: messages.slice(-8).map((m: { me: boolean; text: string }) => ({
        role: m.me ? "user" : "model",
        parts: [{ text: String(m.text).slice(0, 500) }],
      })),
    }),
  });
  if (!res.ok) {
    console.error(res.status, await res.text());
    return Response.json({ reply: "The bot is busy. Please try again in a minute." });
  }
  const json = await res.json();
  const reply = json.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("");
  return Response.json({ reply: reply || "Sorry, I could not answer that." });
}
