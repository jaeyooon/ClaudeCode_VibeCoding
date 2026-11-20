import { cache } from "react";
import type { Category, CategoryId } from "./recipes";
import { getUserDb } from "./supabase-user";

/**
 * 카테고리 저장소 (서버 전용). Supabase categories 테이블을 사용.
 * id는 DB의 identity 컬럼이 발급하므로 삭제된 번호가 다시 쓰이지 않음.
 *
 * 로그인한 유저의 카테고리만 다룸. DB의 RLS가 user_id로 권한을 확인하고,
 * 여기서도 user_id 조건을 함께 걸어 둠 (RLS 설정이 바뀌어도 남의 데이터가 섞이지 않도록).
 */
export const CATEGORY_NAME_MAX = 20;

/**
 * 로그인한 유저의 카테고리 목록 (추가한 순서).
 * 매 요청마다 로그인한 계정 기준으로 DB에서 새로 불러옴 → 계정이 바뀌면 처음부터 다시 불러옴.
 * 한 요청 안에서는 한 번만 조회 (사이드바·레시피 카드 등이 함께 써도) (React cache)
 */
export const getCategories = cache(async (): Promise<Category[]> => {
  const { db, userId } = await getUserDb();
  const { data, error } = await db.from("categories").select("id, name").eq("user_id", userId).order("id");
  if (error) throw new Error(`카테고리 목록을 불러오지 못했습니다: ${error.message}`);
  return data;
});

export async function getCategory(id: CategoryId): Promise<Category | undefined> {
  return (await getCategories()).find((c) => c.id === id);
}

/**
 * 내 카테고리를 삭제. 없는 번호(또는 남의 카테고리)면 false.
 * 이 카테고리의 레시피는 남고 category_id만 비워짐 (외래키 ON DELETE SET NULL)
 */
export async function removeCategory(id: CategoryId): Promise<boolean> {
  const { db, userId } = await getUserDb();
  // 지운 행을 돌려받아, 없으면 이미 삭제된 카테고리로 판단
  const { data, error } = await db.from("categories").delete().eq("id", id).eq("user_id", userId).select("id");
  if (error) throw new Error(`카테고리를 삭제하지 못했습니다: ${error.message}`);
  return data.length > 0;
}

/**
 * 내 카테고리의 이름 변경 (user_id는 바꾸지 않음. RLS도 user_id 변경을 막음).
 * 없는 번호면 "not-found", 내 다른 카테고리와 이름이 겹치면 "duplicate"
 */
export async function renameCategory(
  id: CategoryId,
  name: string,
): Promise<"ok" | "not-found" | "duplicate"> {
  const { db, userId } = await getUserDb();
  // 같은 이름 검사는 내 카테고리 안에서만
  const duplicate = await db
    .from("categories")
    .select("id")
    .eq("user_id", userId)
    .eq("name", name)
    .neq("id", id)
    .limit(1);
  if (duplicate.error) throw new Error(`카테고리를 확인하지 못했습니다: ${duplicate.error.message}`);
  if (duplicate.data.length > 0) return "duplicate";

  // 바뀐 행을 돌려받아, 없으면 이미 삭제된 카테고리로 판단
  const { data, error } = await db
    .from("categories")
    .update({ name })
    .eq("id", id)
    .eq("user_id", userId)
    .select("id");
  if (error) throw new Error(`카테고리 이름을 수정하지 못했습니다: ${error.message}`);
  return data.length > 0 ? "ok" : "not-found";
}

/** 내 카테고리를 새로 저장 (user_id는 DB가 채움). 내 카테고리 중 같은 이름이 있으면 null */
export async function addCategory(name: string): Promise<Category | null> {
  const { db, userId } = await getUserDb();
  // 같은 이름 검사는 내 카테고리 안에서만 (다른 계정에 같은 이름이 있어도 추가 가능)
  const existing = await db
    .from("categories")
    .select("id")
    .eq("user_id", userId)
    .eq("name", name)
    .limit(1);
  if (existing.error) throw new Error(`카테고리를 확인하지 못했습니다: ${existing.error.message}`);
  if (existing.data.length > 0) return null;

  const { data, error } = await db.from("categories").insert({ name }).select("id, name").single();
  if (error) throw new Error(`카테고리를 저장하지 못했습니다: ${error.message}`);
  return data;
}
