import { json, need, str } from "@/lib/api";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const r = await need("family");
  if (typeof r !== "string") return r;
  return json({ statuses: await store().getStatuses() });
}

export async function POST(req: Request) {
  const r = await need("family");
  if (typeof r !== "string") return r;
  const b = await req.json().catch(() => ({}));
  const id = str(b.id, 40);
  if (!/^[A-Za-z0-9_-]+$/.test(id)) return json({ error: "잘못된 요청이에요" }, 400);
  return json({ statuses: await store().setStatus(id, str(b.text, 40)) });
}
