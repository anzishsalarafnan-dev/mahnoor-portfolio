import { list } from "@vercel/blob";

export type Photo = { caption: string; image: string; data?: string };

export async function getPhotos(): Promise<Photo[]> {
  try {
    const { blobs } = await list({ prefix: "gallery/data-" });
    return await Promise.all(
      blobs.map(async (b) => ({ ...(await (await fetch(b.url)).json()), data: b.url }))
    );
  } catch {
    return [];
  }
}
