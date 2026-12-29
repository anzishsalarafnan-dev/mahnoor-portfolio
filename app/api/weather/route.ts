export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const lat = req.headers.get("x-vercel-ip-latitude");
  const lon = req.headers.get("x-vercel-ip-longitude");
  if (!lat || !lon) return Response.json({});
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,is_day`;
    const data = await (await fetch(url, { cache: "no-store" })).json();
    return Response.json({
      city: decodeURIComponent(req.headers.get("x-vercel-ip-city") || ""),
      temp: data.current.temperature_2m,
      code: data.current.weather_code,
      day: data.current.is_day === 1,
    });
  } catch {
    return Response.json({});
  }
}
