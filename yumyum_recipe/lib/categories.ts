import { cacheTag } from "next/cache";
import { getCurrentUserId } from "./auth";
import type { Category, CategoryId } from "./recipes";
import { supabase } from "./supabase";
import { createUserClient } from "./supabase-user";

/**
 * 카테고리 저장소 (서버 전용). Supabase categories 테이블을 사용.
 * id는 DB의 identity 컬럼이 발급하므로 삭제된 번호가 다시 쓰이지 않음.
 */
export const CATEGORIES_TAG = "categories";
export const CATEGORY_NAME_MAX = 20;

/** 로그인한 유저의 카테고리 목록 (추가한 순서) */
export async function getCategories(): Promise<Category[]> {
  return getCategoriesOf(await getCurrentUserId());
}

/**
 * 유저별 카테고리 목록. userId가 캐시 키에 들어가므로 계정이 바뀌면 캐시를 쓰지 않고 새로 불러옴.
 * 다른 유저의 id를 넘겨 남의 데이터를 읽지 못하도록 export하지 않음 (유저 id는 getCategories가 쿠키로 확인)
 */
async function getCategoriesOf(userId: string): Promise<Category[]> {
  "use cache";
  cacheTag(CATEGORIES_TAG);
  const { data, error } = await supabase
    .from("categories")
    .select("id, name")
    .eq("user_id", userId)
    .order("id");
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
 * 없는 번호면 "not-found", 내 다른 카테고리와 이름이 겹치면 "duplicate"
 */
export async function renameCategory(
  id: CategoryId,
  name: string,
): Promise<"ok" | "not-found" | "duplicate"> {
  // 같은 이름 검사는 내 카테고리 안에서만
  const userId = await getCurrentUserId();
  const duplicate = await supabase
    .from("categories")
    .select("id")
    .eq("user_id", userId)
    .eq("name", name)
    .neq("id", id)
    .limit(1);
  if (duplicate.error) throw new Error(`카테고리를 확인하지 못했습니다: ${duplicate.error.message}`);
  if (duplicate.data.length > 0) return "duplicate";

  // 바뀐 행을 돌려받아, 없으면 이미 삭제된 카테고리로 판단
  const { data, error } = await supabase.from("categories").update({ name }).eq("id", id).select("id");
  if (error) throw new Error(`카테고리 이름을 수정하지 못했습니다: ${error.message}`);
  return data.length > 0 ? "ok" : "not-found";
}

/** categories 테이블에 새 카테고리를 저장 (user_id는 DB가 채움). 내 카테고리 중 같은 이름이 있으면 null */
export async function addCategory(name: string): Promise<Category | null> {
  // 같은 이름 검사는 내 카테고리 안에서만 (다른 계정에 같은 이름이 있어도 추가 가능)
  const userId = await getCurrentUserId();
  const existing = await supabase
    .from("categories")
    .select("id")
    .eq("user_id", userId)
    .eq("name", name)
    .limit(1);
  if (existing.error) throw new Error(`카테고리를 확인하지 못했습니다: ${existing.error.message}`);
  if (existing.data.length > 0) return null;

  // 로그인 세션을 보내야 DB가 user_id에 요청한 유저의 id를 넣음
  const userClient = await createUserClient();
  const { data, error } = await userClient.from("categories").insert({ name }).select("id, name").single();
  if (error) throw new Error(`카테고리를 저장하지 못했습니다: ${error.message}`);
  return data;
}
