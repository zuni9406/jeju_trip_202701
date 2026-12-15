import { NextResponse } from "next/server";
import { COOKIE, cookieOpts, makeToken, roleForPassword } from "@/lib/auth";

export async function POST(req: Request) {
  const { password } = await req.json().catch(() => ({}));
  const role = typeof password === "string" && password ? await roleForPassword(password) : null;
  if (!role) {
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json({ error: "비밀번호가 맞지 않아요" }, { status: 401 });
  }
  const res = NextResponse.json({ role });
  res.cookies.set(COOKIE, await makeToken(role), cookieOpts);
  return res;
}
