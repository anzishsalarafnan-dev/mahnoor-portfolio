import { updateTag } from "next/cache";
import { put, del } from "@vercel/blob";
import { redirect } from "next/navigation";
import { getPhotos } from "@/lib/gallery";

const back = (m: string): never => redirect("/admin/gallery?m=" + encodeURIComponent(m));

async function check(form: FormData) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real || form.get("password") !== real) {
    await new Promise((r) => setTimeout(r, 1500));
    back("Wrong password");
  }
}

async function find(form: FormData) {
  const p = (await getPhotos()).find((x) => x.data === form.get("data"));
  return p ?? back("Not found, refresh the page");
}

async function write(caption: string, image: string) {
  await put(`gallery/data-${Date.now()}.json`, JSON.stringify({ caption, image }), { access: "public", addRandomSuffix: true });
}

async function add(form: FormData) {
  "use server";
  await check(form);
  const file = form.get("image") as File;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 3_500_000)
    back("Use a JPG or PNG under 3.5 MB");
  const img = await put(`gallery/img-${Date.now()}`, file, { access: "public", addRandomSuffix: true, contentType: file.type });
  await write(String(form.get("caption") || ""), img.url);
  updateTag("blob");
  back("Photo added");
}

async function edit(form: FormData) {
  "use server";
  await check(form);
  const p = await find(form);
  await write(String(form.get("caption") || ""), p.image);
  await del(p.data!);
  updateTag("blob");
  back("Caption updated");
}

async function remove(form: FormData) {
  "use server";
  await check(form);
  const p = await find(form);
  await del([p.image, p.data!]);
  updateTag("blob");
  back("Photo deleted");
}

export default async function Admin({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { m } = await searchParams;
  const photos = await getPhotos();
  const password = <input name="password" type="password" placeholder="Admin password" required />;
  return (
    <section className="admin">
      <h2>Add photo</h2>
      {m && <p><b>{m}</b></p>}
      <form action={add}>
        {password}
        <input name="caption" placeholder="Caption" />
        <input name="image" type="file" accept="image/png,image/jpeg,image/webp" required />
        <button className="btn">+ Add photo</button>
      </form>
      {photos.map((p) => (
        <form action={edit} key={p.data}>
          <img src={p.image} alt="" width={160} />
          <input type="hidden" name="data" value={p.data} />
          <input name="caption" placeholder="Caption" defaultValue={p.caption} />
          {password}
          <button className="btn">Save caption</button>
          <button className="btn" formAction={remove}>Delete</button>
        </form>
      ))}
    </section>
  );
}
