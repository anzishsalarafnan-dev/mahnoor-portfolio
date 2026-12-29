import { updateTag } from "next/cache";
import { put, del } from "@vercel/blob";
import { redirect } from "next/navigation";
import { getInfo } from "@/lib/info";

async function save(form: FormData) {
  "use server";
  if (!process.env.ADMIN_PASSWORD || form.get("password") !== process.env.ADMIN_PASSWORD) {
    await new Promise((r) => setTimeout(r, 1500));
    redirect("/admin/bot?m=Wrong password");
  }
  const text = String(form.get("text") || "").trim();
  const old = (await getInfo()).find((i) => i.data === form.get("data"));
  const removing = form.get("action") === "delete";
  if (!removing && text)
    await put(`info/data-${Date.now()}.txt`, text, { access: "public", addRandomSuffix: true });
  if (old && (removing || text)) await del(old.data);
  updateTag("blob");
  redirect("/admin/bot?m=Saved");
}

export default async function Admin({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { m } = await searchParams;
  const items = [{ text: "", data: "" }, ...(await getInfo())];
  return (
    <section className="admin">
      <h2>Bot information</h2>
      {m && <p><b>{m}</b></p>}
      {items.map((i) => (
        <form action={save} key={i.data || "new"}>
          <textarea name="text" rows={4} defaultValue={i.text} placeholder="Add new info about you" />
          <input type="hidden" name="data" value={i.data} />
          <input name="password" type="password" placeholder="Admin password" required />
          <button className="btn">{i.data ? "Save" : "+ Add info"}</button>
          {i.data && <button className="btn" name="action" value="delete">Delete</button>}
        </form>
      ))}
    </section>
  );
}
