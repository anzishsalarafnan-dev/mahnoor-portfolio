import { put, del } from "@vercel/blob";
import { redirect } from "next/navigation";
import { getCerts } from "@/lib/certs";

async function check(form: FormData) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real || form.get("password") !== real) {
    await new Promise((r) => setTimeout(r, 1500));
    redirect("/admin?m=Wrong password");
  }
}

async function add(form: FormData) {
  "use server";
  await check(form);
  const file = form.get("image") as File;
  const link = String(form.get("link") || "");
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 3_500_000)
    redirect("/admin?m=Use a JPG or PNG under 3.5 MB");
  if (link && !link.startsWith("https://")) redirect("/admin?m=Link must start with https://");
  const id = Date.now();
  const img = await put(`certs/img-${id}.${file.type.split("/")[1]}`, file, { access: "public", addRandomSuffix: true });
  const cert = { title: String(form.get("title")), issuer: String(form.get("issuer")), link, image: img.url };
  await put(`certs/data-${id}.json`, JSON.stringify(cert), { access: "public", addRandomSuffix: true });
  redirect("/admin?m=Certificate added");
}

async function remove(form: FormData) {
  "use server";
  await check(form);
  const wanted = String(form.get("data"));
  const cert = (await getCerts()).find((c) => c.data === wanted);
  if (cert) await del([cert.image, wanted]);
  redirect("/admin?m=Certificate deleted");
}

export default async function Admin({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { m } = await searchParams;
  const certs = await getCerts();
  return (
    <section className="admin">
      <h2>Add certificate</h2>
      {m && <p><b>{m}</b></p>}
      <form action={add}>
        <input name="password" type="password" placeholder="Admin password" required />
        <input name="title" placeholder="Title" required />
        <input name="issuer" placeholder="Issued by" required />
        <input name="link" placeholder="Credential link (https://...)" />
        <input name="image" type="file" accept="image/png,image/jpeg,image/webp" required />
        <button className="btn">+ Add certificate</button>
      </form>
      {certs.map((c) => (
        <form action={remove} key={c.data}>
          <b>{c.title}</b>
          <input type="hidden" name="data" value={c.data} />
          <input name="password" type="password" placeholder="Admin password" required />
          <button className="btn">Delete</button>
        </form>
      ))}
    </section>
  );
}
