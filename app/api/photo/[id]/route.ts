import { need } from "@/lib/api";
import { store } from "@/lib/store";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const r = await need("family");
  if (typeof r !== "string") return r;
  const { id } = await ctx.params;
  const ph = await store().getPhoto(id);
  if (!ph) return new Response("not found", { status: 404 });
  return new Response(new Uint8Array(ph.bytes), {
    headers: { "Content-Type": ph.type, "Cache-Control": "private, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
  });
}
