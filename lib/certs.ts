import { list } from "@vercel/blob";

export type Cert = { title: string; issuer: string; link: string; image: string; data?: string };

export async function getCerts(): Promise<Cert[]> {
  try {
    const { blobs } = await list({ prefix: "certs/data-" });
    return await Promise.all(
      blobs.map(async (b) => ({ ...(await (await fetch(b.url)).json()), data: b.url }))
    );
  } catch {
    return [];
  }
}
