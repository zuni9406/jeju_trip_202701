import { json, need } from "@/lib/api";
import { store } from "@/lib/store";

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const r = await need("family");
  if (typeof r !== "string") return r;
  const { id } = await ctx.params;
  await store().deletePost(id);
  return json({ ok: true });
}
