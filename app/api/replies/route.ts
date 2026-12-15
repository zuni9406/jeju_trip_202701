import { json, need, str } from "@/lib/api";
import { store } from "@/lib/store";

export async function POST(req: Request) {
  const r = await need("family");
  if (typeof r !== "string") return r;
  const b = await req.json().catch(() => ({}));
  const post = str(b.post, 80), who = str(b.who, 40), text = str(b.text, 300);
  if (!post || !who || !text) return json({ error: "잘못된 요청이에요" }, 400);
  await store().addReply({ post, who, text });
  return json({ ok: true });
}
