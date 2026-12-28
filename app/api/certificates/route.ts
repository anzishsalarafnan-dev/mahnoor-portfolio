import { getCerts } from "@/lib/certs";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(await getCerts());
}
