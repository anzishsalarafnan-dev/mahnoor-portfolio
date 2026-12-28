import { list } from "@vercel/blob";

export type Lab = { title: string; link: string; image: string; data?: string };

export async function getLabs(): Promise<Lab[]> {
  try {
    const { blobs } = await list({ prefix: "labs/data-" });
    return await Promise.all(
      blobs.map(async (b) => ({ ...(await (await fetch(b.url)).json()), data: b.url }))
    );
  } catch {
    return [];
  }
}
