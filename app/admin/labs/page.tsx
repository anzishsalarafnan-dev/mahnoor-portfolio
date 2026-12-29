import { updateTag } from "next/cache";
import { put, del } from "@vercel/blob";
import { redirect } from "next/navigation";
import { getLabs } from "@/lib/labs";

const back = (m: string): never => redirect("/admin/labs?m=" + encodeURIComponent(m));

async function save(form: FormData) {
  "use server";
  if (!process.env.ADMIN_PASSWORD || form.get("password") !== process.env.ADMIN_PASSWORD) {
    await new Promise((r) => setTimeout(r, 1500));
    back("Wrong password");
  }
  const old = (await getLabs()).find((l) => l.data === form.get("data"));
  if (form.get("action") === "delete") {
    if (old) await del([old.image, old.data!].filter(Boolean));
    updateTag("blob");
    back("Badge deleted");
  }
  const title = String(form.get("title") || "").trim();
  const link = String(form.get("link") || "").trim();
  const file = form.get("image") as File | null;
  const hasFile = !!file && file.size > 0;
  if (hasFile && (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 3_500_000))
    back("Use a JPG or PNG under 3.5 MB");
  if (link && !link.startsWith("https://")) back("Link must start with https://");
  if (!old && !hasFile && !title) back("Add a name or a picture");
  let image = old?.image || "";
  if (hasFile)
    image = (await put(`labs/img-${Date.now()}`, file, { access: "public", addRandomSuffix: true, contentType: file.type })).url;
  await put(`labs/data-${Date.now()}.json`, JSON.stringify({ title, link, image }), { access: "public", addRandomSuffix: true });
  if (old) await del(old.data!);
  if (old?.image && hasFile) await del(old.image);
  updateTag("blob");
  back("Badge saved");
}

export default async function Admin({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { m } = await searchParams;
  const items = [{ title: "", link: "", image: "", data: "" }, ...(await getLabs())];
  return (
    <section className="admin">
      <h2>Labs and badges</h2>
      {m && <p><b>{m}</b></p>}
      {items.map((l) => (
        <form action={save} key={l.data || "new"}>
          {l.image && <img src={l.image} alt="" width={90} />}
          <input type="hidden" name="data" value={l.data} />
          <input name="title" placeholder="Badge or lab name" defaultValue={l.title} />
          <input name="link" placeholder="Badge link (https://...)" defaultValue={l.link} />
          <input name="image" type="file" accept="image/png,image/jpeg,image/webp" />
          <input name="password" type="password" placeholder="Admin password" required />
          <button className="btn">{l.data ? "Save changes" : "+ Add badge"}</button>
          {l.data && <button className="btn" name="action" value="delete">Delete</button>}
        </form>
      ))}
    </section>
  );
}
