import { updateTag } from "next/cache";
import { put, del } from "@vercel/blob";
import { redirect, unstable_rethrow } from "next/navigation";
import { getCerts, type Cert } from "@/lib/certs";

async function save(form: FormData, old?: Cert) {
  const file = form.get("image") as File | null;
  const link = String(form.get("link") || "").trim();
  const title = String(form.get("title") || "").trim();
  const issuer = String(form.get("issuer") || "").trim();
  const hasFile = !!file && file.size > 0;
  if (hasFile && (!["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(file.type) || file.size > 3_500_000))
    redirect("/admin?m=Use a JPG, PNG or PDF under 3.5 MB");
  if (link && !link.startsWith("https://")) redirect("/admin?m=Link must start with https://");
  if (!old && !hasFile && !link && !title && !issuer) redirect("/admin?m=Fill at least one field");
  const id = Date.now();
  let image = old?.image || "";
  if (hasFile)
    image = (await put(`certs/img-${id}.${file.type.split("/")[1]}`, file, { access: "public", addRandomSuffix: true, contentType: file.type })).url;
  await put(`certs/data-${id}.json`, JSON.stringify({ title, issuer, link, image }), { access: "public", addRandomSuffix: true });
  if (old?.data) await del(old.data);
  if (hasFile && old?.image) await del(old.image);
}

async function check(form: FormData) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real || form.get("password") !== real) {
    await new Promise((r) => setTimeout(r, 1500));
    redirect("/admin?m=Wrong password");
  }
}

async function find(form: FormData) {
  const cert = (await getCerts()).find((c) => c.data === form.get("data"));
  if (!cert) redirect("/admin?m=Not found, refresh the page");
  return cert;
}

async function add(form: FormData) {
  "use server";
  await check(form);
  try {
    await save(form);
  } catch (e) {
    unstable_rethrow(e);
    redirect("/admin?m=" + encodeURIComponent("ERROR: " + (e as Error).message));
  }
  updateTag("blob");
  redirect("/admin?m=Certificate added");
}

async function edit(form: FormData) {
  "use server";
  await check(form);
  await save(form, await find(form));
  updateTag("blob");
  redirect("/admin?m=Certificate updated");
}

async function remove(form: FormData) {
  "use server";
  await check(form);
  const cert = await find(form);
  await del([cert.image, cert.data].filter(Boolean) as string[]);
  updateTag("blob");
  redirect("/admin?m=Certificate deleted");
}

function Fields({ c }: { c?: Cert }) {
  return (
    <>
      <input name="password" type="password" placeholder="Admin password" required />
      <input name="title" placeholder="Title" defaultValue={c?.title} />
      <input name="issuer" placeholder="Issued by" defaultValue={c?.issuer} />
      <input name="link" placeholder="Credential link (https://...)" defaultValue={c?.link} />
      <input name="image" type="file" accept="image/png,image/jpeg,image/webp,application/pdf" />
    </>
  );
}

export default async function Admin({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { m } = await searchParams;
  const certs = await getCerts();
  return (
    <section className="admin">
      <h2>Add certificate</h2>
      {m && <p><b>{m}</b></p>}
      <form action={add}>
        <Fields />
        <button className="btn">+ Add certificate</button>
      </form>
      {certs.map((c) => (
        <details key={c.data}>
          <summary>Edit or delete: {c.title || "Untitled certificate"}</summary>
          <form action={edit}>
            <input type="hidden" name="data" value={c.data} />
            <Fields c={c} />
            <button className="btn">Save changes</button>
            <button className="btn" formAction={remove}>Delete</button>
          </form>
        </details>
      ))}
    </section>
  );
}
