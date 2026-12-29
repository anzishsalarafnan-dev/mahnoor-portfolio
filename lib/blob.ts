import { list } from "@vercel/blob";
import { unstable_cache } from "next/cache";

export const cachedList = unstable_cache(
  async (options: { prefix: string }) => {
    const { blobs } = await list(options);
    return { blobs: blobs.map(({ url, downloadUrl, pathname }) => ({ url, downloadUrl, pathname })) };
  },
  ["blob-list"],
  { tags: ["blob"], revalidate: 86400 }
);
