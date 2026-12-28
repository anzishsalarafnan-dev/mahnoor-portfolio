import { list } from "@vercel/blob";

export type Project = { title: string; text: string; github: string; live: string; image: string; data?: string };

export async function getProjects(): Promise<Project[]> {
  try {
    const { blobs } = await list({ prefix: "projects/data-" });
    return await Promise.all(
      blobs.map(async (b) => ({ ...(await (await fetch(b.url)).json()), data: b.url }))
    );
  } catch {
    return [];
  }
}
