import { getLabs } from "@/lib/labs";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(await getLabs());
}
