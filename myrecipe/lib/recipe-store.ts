import { cacheTag } from "next/cache";
import type { CategoryId, Recipe } from "./recipes";
import { supabase } from "./supabase";

/**
 * 레시피 저장소 (서버 전용). Supabase recipes 테이블을 사용.
 * id는 DB의 identity 컬럼이 발급하므로 삭제된 번호가 다시 쓰이지 않음.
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

export const RECIPES_TAG = "recipes";

/** recipes 테이블의 전체 레시피 (최근 등록순) */
export async function getRecipes(): Promise<Recipe[]> {
  "use cache";
  cacheTag(RECIPES_TAG);
  const { data, error } = await supabase
    .from("recipes")
    .select(RECIPE_COLUMNS)
    .order("id", { ascending: false })
    .overrideTypes<RecipeRow[], { merge: false }>();
  if (error) throw new Error(`레시피 목록을 불러오지 못했습니다: ${error.message}`);
  return data.map(toRecipe);
}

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

/** recipes 테이블에 새 레시피를 저장 (id·created_at은 DB가 채움) */
export async function addRecipe(input: RecipeInput): Promise<Recipe> {
  const { data, error } = await supabase
    .from("recipes")
    .insert(toRow(input))
    .select(RECIPE_COLUMNS)
    .single()
    .overrideTypes<RecipeRow, { merge: false }>();
  if (error) throw new Error(`레시피를 저장하지 못했습니다: ${error.message}`);
  return toRecipe(data);
}

/** recipes 테이블의 레시피 수정. 없는 번호면 null */
export async function updateRecipe(id: number, input: RecipeInput): Promise<Recipe | null> {
  const { data, error } = await supabase
    .from("recipes")
    .update(toRow(input))
    .eq("id", id)
    .select(RECIPE_COLUMNS)
    .maybeSingle()
    .overrideTypes<RecipeRow | null, { merge: false }>();
  if (error) throw new Error(`레시피를 수정하지 못했습니다: ${error.message}`);
  return data ? toRecipe(data) : null;
}

/** recipes 테이블에서 레시피 삭제. 없는 번호면 null, 있으면 삭제한 레시피 */
export async function removeRecipe(id: number): Promise<Recipe | null> {
  // 지운 행을 돌려받아, 없으면 이미 삭제된 레시피로 판단
  const { data, error } = await supabase
    .from("recipes")
    .delete()
    .eq("id", id)
    .select(RECIPE_COLUMNS)
    .maybeSingle()
    .overrideTypes<RecipeRow | null, { merge: false }>();
  if (error) throw new Error(`레시피를 삭제하지 못했습니다: ${error.message}`);
  return data ? toRecipe(data) : null;
}

/** 수정할 때 기존 레시피를 읽음 (캐시를 거치지 않고 recipes 테이블에서 바로) */
export async function readRecipe(id: number): Promise<Recipe | undefined> {
  const { data, error } = await supabase
    .from("recipes")
    .select(RECIPE_COLUMNS)
    .eq("id", id)
    .maybeSingle()
    .overrideTypes<RecipeRow | null, { merge: false }>();
  if (error) throw new Error(`레시피를 불러오지 못했습니다: ${error.message}`);
  return data ? toRecipe(data) : undefined;
}
