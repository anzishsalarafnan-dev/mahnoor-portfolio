import { getPhotos } from "@/lib/gallery";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(await getPhotos());
}
