import { list } from "@vercel/blob";

export async function getInfo(): Promise<{ text: string; data: string }[]> {
  try {
    const { blobs } = await list({ prefix: "info/data-" });
    return await Promise.all(
      blobs.map(async (b) => ({ text: await (await fetch(b.url)).text(), data: b.url }))
    );
  } catch {
    return [];
  }
}
