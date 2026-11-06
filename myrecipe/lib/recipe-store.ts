import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { cacheTag } from "next/cache";
import type { CategoryId, Recipe } from "./recipes";

/**
 * 레시피 저장소 (서버 전용).
 * 지금은 data/recipes.json 파일에 저장하며, 나중에 DB로 바꿀 때는 이 파일만 수정하면 됨.
 * 형식: { lastId: 마지막으로 발급한 번호, recipes: [...] } (번호 재사용 방지, categories.ts와 같은 방식)
 */
const FILE = path.join(process.cwd(), "data", "recipes.json");

export const RECIPES_TAG = "recipes";

type Store = { lastId: number; recipes: Recipe[] };

async function readStore(): Promise<Store> {
  try {
    return JSON.parse(await readFile(FILE, "utf8")) as Store;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return { lastId: 0, recipes: [] };
    throw error;
  }
}

/** 전체 레시피 (최근 등록순) */
export async function getRecipes(): Promise<Recipe[]> {
  "use cache";
  cacheTag(RECIPES_TAG);
  return (await readStore()).recipes.toSorted((a, b) => b.id - a.id);
}

export async function getRecipe(id: number): Promise<Recipe | undefined> {
  return (await getRecipes()).find((r) => r.id === id);
}

export async function getRecipesByCategory(categoryId: CategoryId): Promise<Recipe[]> {
  return (await getRecipes()).filter((r) => r.categoryId === categoryId);
}

async function writeStore(store: Store) {
  await writeFile(FILE, JSON.stringify(store, null, 2) + "\n", "utf8");
}

export type RecipeInput = Omit<Recipe, "id" | "createdAt" | "updatedAt">;

export async function addRecipe(input: RecipeInput): Promise<Recipe> {
  const store = await readStore();
  const recipe: Recipe = { id: store.lastId + 1, ...input, createdAt: new Date().toISOString() };
  await writeStore({ lastId: recipe.id, recipes: [...store.recipes, recipe] });
  return recipe;
}

/** 레시피 수정. 없는 번호면 null */
export async function updateRecipe(id: number, input: RecipeInput): Promise<Recipe | null> {
  const store = await readStore();
  const current = store.recipes.find((r) => r.id === id);
  if (!current) return null;

  const updated: Recipe = { ...current, ...input, updatedAt: new Date().toISOString() };
  await writeStore({ ...store, recipes: store.recipes.map((r) => (r.id === id ? updated : r)) });
  return updated;
}

/** 레시피 삭제. 없는 번호면 null, 있으면 삭제한 레시피 */
export async function removeRecipe(id: number): Promise<Recipe | null> {
  const store = await readStore();
  const target = store.recipes.find((r) => r.id === id);
  if (!target) return null;

  await writeStore({ ...store, recipes: store.recipes.filter((r) => r.id !== id) });
  return target;
}

/** 수정할 때 기존 레시피를 읽음 (캐시를 거치지 않고 파일에서 바로) */
export async function readRecipe(id: number): Promise<Recipe | undefined> {
  return (await readStore()).recipes.find((r) => r.id === id);
}
