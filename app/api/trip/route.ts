import { json, need } from "@/lib/api";
import { loadTrip, store } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const r = await need("family");
  if (typeof r !== "string") return r;
  return json(await loadTrip());
}

export async function PUT(req: Request) {
  const r = await need("editor");
  if (typeof r !== "string") return r;
  const body = await req.json().catch(() => null);
  if (!body || typeof body.data !== "object" || !Array.isArray(body.data?.members) || typeof body.baseVersion !== "number")
    return json({ error: "잘못된 요청이에요" }, 400);
  if (JSON.stringify(body.data).length > 1_000_000) return json({ error: "내용이 너무 커요" }, 413);
  const version = await store().saveTrip(body.data, body.baseVersion);
  if (version === null) return json({ error: "conflict" }, 409);
  return json({ version });
}
