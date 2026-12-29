import { updateTag } from "next/cache";
import { put, del, list } from "@vercel/blob";
import { cachedList } from "@/lib/blob";
import { redirect } from "next/navigation";

const back = (m: string): never => redirect("/admin/resume?m=" + encodeURIComponent(m));

async function save(form: FormData) {
  "use server";
  if (!process.env.ADMIN_PASSWORD || form.get("password") !== process.env.ADMIN_PASSWORD) {
    await new Promise((r) => setTimeout(r, 1500));
    back("Wrong password");
  }
  const removing = form.get("action") === "delete";
  const file = form.get("file") as File | null;
  if (!removing && (!file || file.type !== "application/pdf" || file.size > 3_500_000))
    back("Choose a PDF under 3.5 MB");
  const { blobs } = await cachedList({ prefix: "resume/" });
  if (!removing)
    await put("resume/Mahnoor-CV.pdf", file!, { access: "public", addRandomSuffix: true });
  if (blobs.length) await del(blobs.map((b) => b.url));
  updateTag("blob");
  back(removing ? "CV deleted" : "CV saved");
}

export default async function Admin({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { m } = await searchParams;
  const { blobs } = await cachedList({ prefix: "resume/" });
  return (
    <section className="admin">
      <h2>Resume</h2>
      {m && <p><b>{m}</b></p>}
      <p>{blobs[0] ? <a href={blobs[0].url} target="_blank">View current CV</a> : "No CV uploaded yet."}</p>
      <form action={save}>
        <input name="password" type="password" placeholder="Admin password" required />
        <input name="file" type="file" accept="application/pdf" />
        <button className="btn">Upload or replace CV</button>
        {blobs[0] && <button className="btn" name="action" value="delete">Delete CV</button>}
      </form>
    </section>
  );
}
