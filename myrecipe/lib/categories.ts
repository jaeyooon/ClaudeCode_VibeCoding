import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { cacheTag } from "next/cache";
import type { Category, CategoryId } from "./recipes";

/**
 * 카테고리 저장소 (서버 전용).
 * 목록 조회·추가·이름 수정은 Supabase categories 테이블을 사용.
 * 삭제는 아직 data/categories.json 파일을 사용 (DB로 옮기기 전).
 *
 * 파일 형식: { lastId: 마지막으로 발급한 번호, categories: [...] }
 * lastId를 따로 두는 이유: 삭제된 번호를 다시 쓰면 옛 링크나 그 카테고리의 레시피가
 * 엉뚱한 새 카테고리에 연결되기 때문 (DB의 auto increment와 같은 방식).
 */
const FILE = path.join(process.cwd(), "data", "categories.json");

export const CATEGORIES_TAG = "categories";
export const CATEGORY_NAME_MAX = 20;

type Store = { lastId: number; categories: Category[] };

/**
 * 로그인이 없어 쿠키가 필요 없는 Supabase 클라이언트.
 * "use cache" 함수 안에서는 cookies()를 쓸 수 없어 utils/supabase/server.ts 대신 사용.
 */
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  { auth: { persistSession: false } },
);

async function readStore(): Promise<Store> {
  try {
    return JSON.parse(await readFile(FILE, "utf8")) as Store;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return { lastId: 0, categories: [] };
    throw error;
  }
}

async function writeStore(store: Store) {
  await writeFile(FILE, JSON.stringify(store, null, 2) + "\n", "utf8");
}

/** categories 테이블의 카테고리 목록 (추가한 순서) */
export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheTag(CATEGORIES_TAG);
  const { data, error } = await supabase.from("categories").select("id, name").order("id");
  if (error) throw new Error(`카테고리 목록을 불러오지 못했습니다: ${error.message}`);
  return data;
}

export async function getCategory(id: CategoryId): Promise<Category | undefined> {
  return (await getCategories()).find((c) => c.id === id);
}

/** 카테고리를 삭제. 없는 번호면 false */
export async function removeCategory(id: CategoryId): Promise<boolean> {
  const store = await readStore();
  const categories = store.categories.filter((c) => c.id !== id);
  if (categories.length === store.categories.length) return false;

  await writeStore({ ...store, categories });
  return true;
}

/**
 * categories 테이블의 카테고리 이름 변경.
 * 없는 번호면 "not-found", 다른 카테고리와 이름이 겹치면 "duplicate"
 */
export async function renameCategory(
  id: CategoryId,
  name: string,
): Promise<"ok" | "not-found" | "duplicate"> {
  const duplicate = await supabase.from("categories").select("id").eq("name", name).neq("id", id).limit(1);
  if (duplicate.error) throw new Error(`카테고리를 확인하지 못했습니다: ${duplicate.error.message}`);
  if (duplicate.data.length > 0) return "duplicate";

  // 바뀐 행을 돌려받아, 없으면 이미 삭제된 카테고리로 판단
  const { data, error } = await supabase.from("categories").update({ name }).eq("id", id).select("id");
  if (error) throw new Error(`카테고리 이름을 수정하지 못했습니다: ${error.message}`);
  return data.length > 0 ? "ok" : "not-found";
}

/** categories 테이블에 새 카테고리를 저장. 같은 이름이 있으면 null */
export async function addCategory(name: string): Promise<Category | null> {
  const existing = await supabase.from("categories").select("id").eq("name", name).limit(1);
  if (existing.error) throw new Error(`카테고리를 확인하지 못했습니다: ${existing.error.message}`);
  if (existing.data.length > 0) return null;

  const { data, error } = await supabase.from("categories").insert({ name }).select("id, name").single();
  if (error) throw new Error(`카테고리를 저장하지 못했습니다: ${error.message}`);
  return data;
}
