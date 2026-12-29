import { list } from "@vercel/blob";
import { cachedList } from "@/lib/blob";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { blobs } = await cachedList({ prefix: "resume/" });
    return Response.json({ url: blobs[0]?.downloadUrl ?? "" });
  } catch {
    return Response.json({ url: "" });
  }
}
