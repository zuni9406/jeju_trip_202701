import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import seed from "./seed.json";
import type { Post, Reply, Trip } from "./types";

export type NewPost = Omit<Post, "id" | "at" | "photos" | "replies">;
export type Photo = { bytes: Buffer; type: string };

interface Store {
  getTrip(): Promise<{ data: Trip; version: number }>;
  /** baseVersion이 최신이 아니면 null을 돌려줘요 (충돌). */
  saveTrip(data: Trip, baseVersion: number): Promise<number | null>;
  listPosts(): Promise<Post[]>;
  addPost(p: NewPost, photos: Photo[]): Promise<void>;
  deletePost(id: string): Promise<void>;
  addReply(r: Omit<Reply, "id" | "at">): Promise<void>;
  getPhoto(id: string): Promise<Photo | null>;
  getStatuses(): Promise<Statuses>;
  setStatus(id: string, text: string): Promise<Statuses>;
}

export type Statuses = Record<string, { text: string; at: number }>;

const SAFE_ID = /^[A-Za-z0-9._-]{1,80}$/;
const ext = (t: string) => (t === "image/png" ? "png" : t === "image/webp" ? "webp" : "jpg");
const typeOf = (id: string) => (id.endsWith(".png") ? "image/png" : id.endsWith(".webp") ? "image/webp" : "image/jpeg");

/* ---------- Supabase ---------- */
class SupabaseStore implements Store {
  private db: SupabaseClient;
  private bucket = process.env.SUPABASE_BUCKET || "photos";
  constructor(url: string, key: string) {
    this.db = createClient(url, key, { auth: { persistSession: false } });
  }
  async getTrip(): Promise<{ data: Trip; version: number }> {
    const { data, error } = await this.db.from("trip").select("data,version").eq("id", 1).maybeSingle();
    if (error) throw error;
    if (data) return { data: data.data as Trip, version: data.version as number };
    const { error: e2 } = await this.db.from("trip").insert({ id: 1, data: seed, version: 1 });
    if (e2 && e2.code !== "23505") throw e2;
    return this.getTrip();
  }
  async saveTrip(data: Trip, base: number) {
    const { data: rows, error } = await this.db
      .from("trip")
      .update({ data, version: base + 1, updated_at: new Date().toISOString() })
      .eq("id", 1)
      .eq("version", base)
      .select("version");
    if (error) throw error;
    return rows && rows.length ? (rows[0].version as number) : null;
  }
  async listPosts() {
    const [p, r] = await Promise.all([
      this.db.from("posts").select("*").order("created_at", { ascending: false }).limit(300),
      this.db.from("replies").select("*").order("created_at", { ascending: true }).limit(2000),
    ]);
    if (p.error) throw p.error;
    if (r.error) throw r.error;
    const reps: Reply[] = (r.data || []).map((x) => ({
      id: x.id, post: x.post_id, who: x.who, text: x.text, at: Date.parse(x.created_at),
    }));
    return (p.data || []).map((x) => ({
      id: x.id, who: x.who, day: x.day, place: x.place || "", pid: x.pid || "",
      rate: x.rate || 0, text: x.text || "", photos: x.photos || [], at: Date.parse(x.created_at),
      replies: reps.filter((y) => y.post === x.id),
    }));
  }
  async addPost(p: NewPost, photos: Photo[]) {
    const ids: string[] = [];
    for (const ph of photos) {
      const id = `${randomUUID()}.${ext(ph.type)}`;
      const { error } = await this.db.storage.from(this.bucket).upload(id, ph.bytes, { contentType: ph.type });
      if (error) throw error;
      ids.push(id);
    }
    const { error } = await this.db.from("posts").insert({ ...p, photos: ids });
    if (error) throw error;
  }
  async deletePost(id: string) {
    const { data } = await this.db.from("posts").select("photos").eq("id", id).maybeSingle();
    const { error } = await this.db.from("posts").delete().eq("id", id);
    if (error) throw error;
    if (data?.photos?.length) await this.db.storage.from(this.bucket).remove(data.photos);
  }
  async addReply(r: Omit<Reply, "id" | "at">) {
    const { error } = await this.db.from("replies").insert({ post_id: r.post, who: r.who, text: r.text });
    if (error) throw error;
  }
  async getPhoto(id: string) {
    if (!SAFE_ID.test(id)) return null;
    const { data, error } = await this.db.storage.from(this.bucket).download(id);
    if (error || !data) return null;
    return { bytes: Buffer.from(await data.arrayBuffer()), type: typeOf(id) };
  }
  // 상태메시지는 사진 버킷의 JSON 파일 하나에 저장해요 (표를 따로 만들 필요 없음).
  async getStatuses(): Promise<Statuses> {
    const { data, error } = await this.db.storage.from(this.bucket).download("meta/statuses.json");
    if (error || !data) return {};
    try { return JSON.parse(await data.text()); } catch { return {}; }
  }
  async setStatus(id: string, text: string) {
    const all = await this.getStatuses();
    all[id] = { text, at: Date.now() };
    const { error } = await this.db.storage.from(this.bucket)
      .upload("meta/statuses.json", Buffer.from(JSON.stringify(all)), { contentType: "application/json", upsert: true });
    if (error) throw error;
    return all;
  }
}

/* ---------- 로컬 파일 (개발용) ---------- */
class FileStore implements Store {
  private dir = path.join(process.cwd(), ".data");
  private async read<T>(name: string, dflt: T): Promise<T> {
    try { return JSON.parse(await fs.readFile(path.join(this.dir, name), "utf8")); } catch { return dflt; }
  }
  private async write(name: string, v: unknown) {
    await fs.mkdir(this.dir, { recursive: true });
    const f = path.join(this.dir, name);
    await fs.writeFile(f + ".tmp", JSON.stringify(v));
    await fs.rename(f + ".tmp", f);
  }
  async getTrip() {
    return this.read("trip.json", { data: seed as Trip, version: 1 });
  }
  async saveTrip(data: Trip, base: number) {
    const cur = await this.getTrip();
    if (cur.version !== base) return null;
    await this.write("trip.json", { data, version: base + 1 });
    return base + 1;
  }
  async listPosts() {
    const posts = await this.read<Omit<Post, "replies">[]>("posts.json", []);
    const reps = await this.read<Reply[]>("replies.json", []);
    return posts
      .sort((a, b) => b.at - a.at)
      .map((p) => ({ ...p, replies: reps.filter((r) => r.post === p.id).sort((a, b) => a.at - b.at) }));
  }
  async addPost(p: NewPost, photos: Photo[]) {
    const ids: string[] = [];
    await fs.mkdir(path.join(this.dir, "photos"), { recursive: true });
    for (const ph of photos) {
      const id = `${randomUUID()}.${ext(ph.type)}`;
      await fs.writeFile(path.join(this.dir, "photos", id), ph.bytes);
      ids.push(id);
    }
    const posts = await this.read<Omit<Post, "replies">[]>("posts.json", []);
    posts.push({ ...p, id: randomUUID(), photos: ids, at: Date.now() });
    await this.write("posts.json", posts);
  }
  async deletePost(id: string) {
    const posts = await this.read<Omit<Post, "replies">[]>("posts.json", []);
    const gone = posts.find((p) => p.id === id);
    await this.write("posts.json", posts.filter((p) => p.id !== id));
    const reps = await this.read<Reply[]>("replies.json", []);
    await this.write("replies.json", reps.filter((r) => r.post !== id));
    for (const ph of gone?.photos || []) await fs.rm(path.join(this.dir, "photos", ph), { force: true });
  }
  async addReply(r: Omit<Reply, "id" | "at">) {
    const reps = await this.read<Reply[]>("replies.json", []);
    reps.push({ ...r, id: randomUUID(), at: Date.now() });
    await this.write("replies.json", reps);
  }
  async getPhoto(id: string) {
    if (!SAFE_ID.test(id)) return null;
    try {
      return { bytes: await fs.readFile(path.join(this.dir, "photos", id)), type: typeOf(id) };
    } catch {
      return null;
    }
  }
  async getStatuses() {
    return this.read<Statuses>("statuses.json", {});
  }
  async setStatus(id: string, text: string) {
    const all = await this.getStatuses();
    all[id] = { text, at: Date.now() };
    await this.write("statuses.json", all);
    return all;
  }
}

import { applyPatches } from "./patches";

/** 여행 데이터를 읽고, 아직 적용 안 된 보충이 있으면 채워서 저장해요. */
export async function loadTrip(): Promise<{ data: Trip; version: number }> {
  const cur = await store().getTrip();
  const next = applyPatches(cur.data);
  if (!next) return cur;
  const v = await store().saveTrip(next, cur.version);
  return v === null ? store().getTrip() : { data: next, version: v };
}

let inst: Store | null = null;
export function store(): Store {
  if (inst) return inst;
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!(url && key) && process.env.VERCEL)
    throw new Error("Vercel 환경 변수에 SUPABASE_URL과 SUPABASE_SERVICE_ROLE_KEY를 넣어 주세요");
  inst = url && key ? new SupabaseStore(url, key) : new FileStore();
  return inst;
}
