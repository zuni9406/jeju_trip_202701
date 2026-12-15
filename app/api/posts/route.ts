import { json, need, str } from "@/lib/api";
import { store, type Photo } from "@/lib/store";

export const dynamic = "force-dynamic";
const MAX_PHOTO = 6 * 1024 * 1024;
const OK_TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function GET() {
  const r = await need("family");
  if (typeof r !== "string") return r;
  return json({ posts: await store().listPosts() });
}

export async function POST(req: Request) {
  const r = await need("family");
  if (typeof r !== "string") return r;
  const fd = await req.formData().catch(() => null);
  if (!fd) return json({ error: "잘못된 요청이에요" }, 400);
  const who = str(fd.get("who"), 40);
  if (!who) return json({ error: "이름을 골라 주세요" }, 400);
  const photos: Photo[] = [];
  for (const f of fd.getAll("photos").slice(0, 4)) {
    if (!(f instanceof File) || !f.size) continue;
    if (!OK_TYPES.includes(f.type)) return json({ error: "JPG, PNG, WebP 사진만 올릴 수 있어요" }, 400);
    if (f.size > MAX_PHOTO) return json({ error: "사진 한 장은 6MB까지예요" }, 413);
    photos.push({ bytes: Buffer.from(await f.arrayBuffer()), type: f.type });
  }
  const rate = Math.max(0, Math.min(5, Math.round(Number(fd.get("rate")) || 0)));
  const text = str(fd.get("text"), 1000);
  if (!text && !photos.length && !rate) return json({ error: "별점, 코멘트, 사진 중 하나는 남겨 주세요" }, 400);
  await store().addPost(
    { who, day: Math.max(0, Math.min(30, Number(fd.get("day")) || 0)), place: str(fd.get("place"), 60), pid: str(fd.get("pid"), 60), rate, text },
    photos,
  );
  return json({ ok: true });
}
