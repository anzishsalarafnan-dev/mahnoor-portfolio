import { updateTag } from "next/cache";
import { put, del } from "@vercel/blob";
import { redirect } from "next/navigation";
import { getProjects, type Project } from "@/lib/projects";

const back = (m: string): never => redirect("/admin/projects?m=" + encodeURIComponent(m));

async function check(form: FormData) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real || form.get("password") !== real) {
    await new Promise((r) => setTimeout(r, 1500));
    back("Wrong password");
  }
}

async function find(form: FormData) {
  const p = (await getProjects()).find((x) => x.data === form.get("data"));
  return p ?? back("Not found, refresh the page");
}

async function save(form: FormData, old?: Project) {
  const get = (k: string) => String(form.get(k) || "").trim();
  const file = form.get("image") as File | null;
  const hasFile = !!file && file.size > 0;
  if (hasFile && (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 3_500_000))
    back("Use a JPG or PNG under 3.5 MB");
  for (const k of ["github", "live"])
    if (get(k) && !get(k).startsWith("https://")) back("Links must start with https://");
  const id = Date.now();
  let image = old?.image || "";
  if (hasFile)
    image = (await put(`projects/img-${id}`, file, { access: "public", addRandomSuffix: true, contentType: file.type })).url;
  const p = { title: get("title"), text: get("text"), github: get("github"), live: get("live"), image };
  await put(`projects/data-${id}.json`, JSON.stringify(p), { access: "public", addRandomSuffix: true });
  if (old?.data) await del(old.data);
  if (hasFile && old?.image) await del(old.image);
}

async function add(form: FormData) {
  "use server";
  await check(form);
  await save(form);
  updateTag("blob");
  back("Project added");
}

async function edit(form: FormData) {
  "use server";
  await check(form);
  await save(form, await find(form));
  updateTag("blob");
  back("Project updated");
}

async function remove(form: FormData) {
  "use server";
  await check(form);
  const p = await find(form);
  await del([p.image, p.data].filter(Boolean) as string[]);
  updateTag("blob");
  back("Project deleted");
}

function Fields({ p }: { p?: Project }) {
  return (
    <>
      <input name="password" type="password" placeholder="Admin password" required />
      <input name="title" placeholder="Project name" defaultValue={p?.title} />
      <input name="text" placeholder="Short description" defaultValue={p?.text} />
      <input name="github" placeholder="GitHub link (https://...)" defaultValue={p?.github} />
      <input name="live" placeholder="Live link (https://...)" defaultValue={p?.live} />
      <input name="image" type="file" accept="image/png,image/jpeg,image/webp" />
    </>
  );
}

export default async function Admin({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { m } = await searchParams;
  const items = await getProjects();
  return (
    <section className="admin">
      <h2>Add project</h2>
      {m && <p><b>{m}</b></p>}
      <form action={add}>
        <Fields />
        <button className="btn">+ Add project</button>
      </form>
      {items.map((p) => (
        <details key={p.data}>
          <summary>Edit or delete: {p.title || "Untitled project"}</summary>
          <form action={edit}>
            <input type="hidden" name="data" value={p.data} />
            <Fields p={p} />
            <button className="btn">Save changes</button>
            <button className="btn" formAction={remove}>Delete</button>
          </form>
        </details>
      ))}
    </section>
  );
}
