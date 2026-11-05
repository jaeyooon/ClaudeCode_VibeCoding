import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { cacheTag } from "next/cache";
import type { Category, CategoryId } from "./recipes";

/**
 * 카테고리 저장소 (서버 전용).
 * 지금은 data/categories.json 파일에 저장하며, 나중에 DB로 바꿀 때는 이 파일만 수정하면 됨.
 *
 * 파일 형식: { lastId: 마지막으로 발급한 번호, categories: [...] }
 * lastId를 따로 두는 이유: 삭제된 번호를 다시 쓰면 옛 링크나 그 카테고리의 레시피가
 * 엉뚱한 새 카테고리에 연결되기 때문 (DB의 auto increment와 같은 방식).
 */
const FILE = path.join(process.cwd(), "data", "categories.json");

export const CATEGORIES_TAG = "categories";
export const CATEGORY_NAME_MAX = 20;

type Store = { lastId: number; categories: Category[] };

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

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheTag(CATEGORIES_TAG);
  return (await readStore()).categories;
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

/** 카테고리 이름 변경. 없는 번호면 "not-found", 다른 카테고리와 이름이 겹치면 "duplicate" */
export async function renameCategory(
  id: CategoryId,
  name: string,
): Promise<"ok" | "not-found" | "duplicate"> {
  const store = await readStore();
  const target = store.categories.find((c) => c.id === id);
  if (!target) return "not-found";
  if (store.categories.some((c) => c.id !== id && c.name === name)) return "duplicate";

  if (target.name !== name) {
    await writeStore({
      ...store,
      categories: store.categories.map((c) => (c.id === id ? { ...c, name } : c)),
    });
  }
  return "ok";
}

/** 새 카테고리를 저장. 같은 이름이 있으면 null */
export async function addCategory(name: string): Promise<Category | null> {
  const store = await readStore();
  if (store.categories.some((c) => c.name === name)) return null;

  const category: Category = { id: store.lastId + 1, name };
  await writeStore({ lastId: category.id, categories: [...store.categories, category] });
  return category;
}
