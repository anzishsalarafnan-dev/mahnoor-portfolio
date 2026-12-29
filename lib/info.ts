import { list } from "@vercel/blob";
import { cachedList } from "@/lib/blob";

export async function getInfo(): Promise<{ text: string; data: string }[]> {
  try {
    const { blobs } = await cachedList({ prefix: "info/data-" });
    return await Promise.all(
      blobs.map(async (b) => ({ text: await (await fetch(b.url)).text(), data: b.url }))
    );
  } catch {
    return [];
  }
}
