import { list } from "@vercel/blob";
import { cachedList } from "@/lib/blob";

export type Photo = { caption: string; image: string; data?: string };

export async function getPhotos(): Promise<Photo[]> {
  try {
    const { blobs } = await cachedList({ prefix: "gallery/data-" });
    return await Promise.all(
      blobs.map(async (b) => ({ ...(await (await fetch(b.url)).json()), data: b.url }))
    );
  } catch {
    return [];
  }
}
