import { cache } from "react";
import type { CategoryId, Recipe } from "./recipes";
import { getUserDb } from "./supabase-user";

/**
 * 레시피 저장소 (서버 전용). Supabase recipes 테이블을 사용.
 * id는 DB의 identity 컬럼이 발급하므로 삭제된 번호가 다시 쓰이지 않음.
 *
 * 로그인한 유저의 레시피만 다룸. DB의 RLS가 user_id로 권한을 확인하고,
 * 여기서도 user_id 조건을 함께 걸어 둠 (lib/categories.ts와 같은 방식).
 */

/** recipes 테이블의 한 행 (category_id는 카테고리가 삭제되면 비워짐) */
type RecipeRow = {
  id: number;
  name: string | null;
  category_id: number | null;
  ingredients: string | null;
  directions: string | null;
  url: string | null;
  title: string | null;
  thumbnail_url: string | null;
  created_at: string;
};

const RECIPE_COLUMNS = "id, name, category_id, ingredients, directions, url, title, thumbnail_url, created_at";

/** 테이블 행 → 앱에서 쓰는 Recipe 형태 */
function toRecipe(row: RecipeRow): Recipe {
  return {
    id: row.id,
    name: row.name ?? "",
    categoryId: row.category_id,
    ingredients: row.ingredients ?? "",
    steps: row.directions ?? "",
    video: row.url ? { url: row.url, title: row.title, thumbnail: row.thumbnail_url } : null,
    createdAt: row.created_at,
  };
}

/**
 * 로그인한 유저의 전체 레시피 (최근 등록순).
 * 매 요청마다 로그인한 계정 기준으로 DB에서 새로 불러옴 → 계정이 바뀌면 처음부터 다시 불러옴.
 * 한 요청 안에서는 한 번만 조회 (React cache)
 */
export const getRecipes = cache(async (): Promise<Recipe[]> => {
  const { db, userId } = await getUserDb();
  const { data, error } = await db
    .from("recipes")
    .select(RECIPE_COLUMNS)
    .eq("user_id", userId)
    .order("id", { ascending: false })
    .overrideTypes<RecipeRow[], { merge: false }>();
  if (error) throw new Error(`레시피 목록을 불러오지 못했습니다: ${error.message}`);
  return data.map(toRecipe);
});

export async function getRecipe(id: number): Promise<Recipe | undefined> {
  return (await getRecipes()).find((r) => r.id === id);
}

export async function getRecipesByCategory(categoryId: CategoryId): Promise<Recipe[]> {
  return (await getRecipes()).filter((r) => r.categoryId === categoryId);
}

export type RecipeInput = Omit<Recipe, "id" | "createdAt" | "updatedAt">;

/** 입력값 → recipes 테이블에 저장할 컬럼 값 (등록·수정 공통) */
function toRow(input: RecipeInput): Omit<RecipeRow, "id" | "created_at"> {
  return {
    name: input.name,
    category_id: input.categoryId,
    ingredients: input.ingredients,
    directions: input.steps,
    url: input.video?.url ?? null,
    title: input.video?.title ?? null,
    thumbnail_url: input.video?.thumbnail ?? null,
  };
}

/** 내 레시피를 새로 저장 (id·created_at·user_id는 DB가 채움) */
export async function addRecipe(input: RecipeInput): Promise<Recipe> {
  const { db } = await getUserDb();
  const { data, error } = await db
    .from("recipes")
    .insert(toRow(input))
    .select(RECIPE_COLUMNS)
    .single()
    .overrideTypes<RecipeRow, { merge: false }>();
  if (error) throw new Error(`레시피를 저장하지 못했습니다: ${error.message}`);
  return toRecipe(data);
}

/** 내 레시피 수정 (user_id는 바꾸지 않음). 없는 번호(또는 남의 레시피)면 null */
export async function updateRecipe(id: number, input: RecipeInput): Promise<Recipe | null> {
  const { db, userId } = await getUserDb();
  const { data, error } = await db
    .from("recipes")
    .update(toRow(input))
    .eq("id", id)
    .eq("user_id", userId)
    .select(RECIPE_COLUMNS)
    .maybeSingle()
    .overrideTypes<RecipeRow | null, { merge: false }>();
  if (error) throw new Error(`레시피를 수정하지 못했습니다: ${error.message}`);
  return data ? toRecipe(data) : null;
}

/** 내 레시피 삭제. 없는 번호(또는 남의 레시피)면 null, 있으면 삭제한 레시피 */
export async function removeRecipe(id: number): Promise<Recipe | null> {
  const { db, userId } = await getUserDb();
  // 지운 행을 돌려받아, 없으면 이미 삭제된 레시피로 판단
  const { data, error } = await db
    .from("recipes")
    .delete()
    .eq("id", id)
    .eq("user_id", userId)
    .select(RECIPE_COLUMNS)
    .maybeSingle()
    .overrideTypes<RecipeRow | null, { merge: false }>();
  if (error) throw new Error(`레시피를 삭제하지 못했습니다: ${error.message}`);
  return data ? toRecipe(data) : null;
}

/** 수정할 때 내 기존 레시피를 읽음 (목록을 거치지 않고 recipes 테이블에서 바로). 남의 레시피면 undefined */
export async function readRecipe(id: number): Promise<Recipe | undefined> {
  const { db, userId } = await getUserDb();
  const { data, error } = await db
    .from("recipes")
    .select(RECIPE_COLUMNS)
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle()
    .overrideTypes<RecipeRow | null, { merge: false }>();
  if (error) throw new Error(`레시피를 불러오지 못했습니다: ${error.message}`);
  return data ? toRecipe(data) : undefined;
}
