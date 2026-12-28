import { list } from "@vercel/blob";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { blobs } = await list({ prefix: "resume/" });
    return Response.json({ url: blobs[0]?.downloadUrl ?? "" });
  } catch {
    return Response.json({ url: "" });
  }
}
