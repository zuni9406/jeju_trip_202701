import { cookies } from "next/headers";
import type { Role } from "./types";

export const COOKIE = "jeju_session";
const MAX_AGE = 60 * 60 * 24 * 60; // 60일

function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (s && s.length >= 16) return s;
  if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET 환경 변수를 16자 이상으로 설정해 주세요");
  return "dev-only-secret-change-me";
}

const enc = new TextEncoder();
const b64u = (b: ArrayBuffer | Uint8Array) =>
  Buffer.from(b instanceof Uint8Array ? b : new Uint8Array(b)).toString("base64url");

async function hmac(data: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64u(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

function safeEq(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  if (x.length !== y.length) return false;
  let r = 0;
  for (let i = 0; i < x.length; i++) r |= x[i] ^ y[i];
  return r === 0;
}

export async function makeToken(role: Role): Promise<string> {
  const body = b64u(enc.encode(JSON.stringify({ role, exp: Date.now() + MAX_AGE * 1000 })));
  return `${body}.${await hmac(body)}`;
}

export async function readToken(tok: string | undefined): Promise<Role | null> {
  if (!tok) return null;
  const [body, sig] = tok.split(".");
  if (!body || !sig || !safeEq(sig, await hmac(body))) return null;
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString());
    if (typeof p.exp !== "number" || p.exp < Date.now()) return null;
    return p.role === "editor" ? "editor" : p.role === "family" ? "family" : null;
  } catch {
    return null;
  }
}

/** 비밀번호를 해시끼리 비교해서 길이·타이밍 정보가 새지 않게 해요. */
export async function roleForPassword(pw: string): Promise<Role | null> {
  const h = await hmac("pw:" + pw);
  const ed = process.env.EDITOR_PASSWORD, fam = process.env.FAMILY_PASSWORD;
  if (ed && safeEq(h, await hmac("pw:" + ed))) return "editor";
  if (fam && safeEq(h, await hmac("pw:" + fam))) return "family";
  return null;
}

export async function currentRole(): Promise<Role | null> {
  const jar = await cookies();
  return readToken(jar.get(COOKIE)?.value);
}

export const cookieOpts = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: MAX_AGE,
};
