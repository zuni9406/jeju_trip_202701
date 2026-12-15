import { NextResponse } from "next/server";
import { currentRole } from "./auth";
import type { Role } from "./types";

export const json = (body: unknown, status = 200) => NextResponse.json(body, { status });

/** 로그인 확인. 실패하면 응답을, 성공하면 역할을 돌려줘요. */
export async function need(min: Role): Promise<Role | NextResponse> {
  const role = await currentRole();
  if (!role) return json({ error: "로그인이 필요해요" }, 401);
  if (min === "editor" && role !== "editor") return json({ error: "편집 권한이 없어요" }, 403);
  return role;
}

export const str = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);
