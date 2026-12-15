import { NextResponse } from "next/server";
import { COOKIE, cookieOpts, makeToken, roleForPassword } from "@/lib/auth";

export async function POST(req: Request) {
  const { password } = await req.json().catch(() => ({}));
  let role: Awaited<ReturnType<typeof roleForPassword>> = null;
  try {
    role = typeof password === "string" && password ? await roleForPassword(password) : null;
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "서버 설정 오류예요" }, { status: 500 });
  }
  if (!process.env.FAMILY_PASSWORD && !process.env.EDITOR_PASSWORD)
    return NextResponse.json({ error: "Vercel 환경 변수에 FAMILY_PASSWORD와 EDITOR_PASSWORD를 넣고 Redeploy 해 주세요" }, { status: 500 });
  if (!role) {
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json({ error: "비밀번호가 맞지 않아요" }, { status: 401 });
  }
  const res = NextResponse.json({ role });
  res.cookies.set(COOKIE, await makeToken(role), cookieOpts);
  return res;
}
