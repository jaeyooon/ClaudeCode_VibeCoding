import { createClient } from "@supabase/supabase-js";
import { cacheTag } from "next/cache";
import type { Category, CategoryId } from "./recipes";

/**
 * 카테고리 저장소 (서버 전용). Supabase categories 테이블을 사용.
 * id는 DB의 identity 컬럼이 발급하므로 삭제된 번호가 다시 쓰이지 않음.
 */
export const CATEGORIES_TAG = "categories";
export const CATEGORY_NAME_MAX = 20;

/**
 * 로그인이 없어 쿠키가 필요 없는 Supabase 클라이언트.
 * "use cache" 함수 안에서는 cookies()를 쓸 수 없어 utils/supabase/server.ts 대신 사용.
 */
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  { auth: { persistSession: false } },
);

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

/**
 * categories 테이블에서 카테고리를 삭제. 없는 번호면 false.
 * 이 카테고리의 레시피는 남고 category_id만 비워짐 (외래키 ON DELETE SET NULL)
 */
export async function removeCategory(id: CategoryId): Promise<boolean> {
  // 지운 행을 돌려받아, 없으면 이미 삭제된 카테고리로 판단
  const { data, error } = await supabase.from("categories").delete().eq("id", id).select("id");
  if (error) throw new Error(`카테고리를 삭제하지 못했습니다: ${error.message}`);
  return data.length > 0;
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
