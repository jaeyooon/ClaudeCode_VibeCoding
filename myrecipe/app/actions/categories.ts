"use server";

import { revalidatePath, updateTag } from "next/cache";
import {
  addCategory,
  CATEGORIES_TAG,
  CATEGORY_NAME_MAX,
  removeCategory,
  renameCategory,
} from "@/lib/categories";
import { parseCategoryId } from "@/lib/recipes";

export type CategoryFormState = { ok: boolean; error?: string };

const DUPLICATE_ERROR = "이미 있는 카테고리입니다.";

/** 이름 검사. 문제가 있으면 오류 문구, 없으면 null */
function validateName(name: string): string | null {
  if (!name) return "카테고리 이름을 입력해 주세요.";
  if (name.length > CATEGORY_NAME_MAX) return `카테고리 이름은 ${CATEGORY_NAME_MAX}자 이내로 입력해 주세요.`;
  return null;
}

function readName(formData: FormData): string {
  return String(formData.get("name") ?? "").trim();
}

export async function createCategory(
  _prev: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  const name = readName(formData);
  const invalid = validateName(name);
  if (invalid) return { ok: false, error: invalid };

  const created = await addCategory(name);
  if (!created) return { ok: false, error: DUPLICATE_ERROR };

  // 사이드바·카테고리 페이지·등록 폼이 새 목록을 바로 보도록 캐시 갱신
  updateTag(CATEGORIES_TAG);
  revalidatePath("/", "layout"); // 모든 페이지의 사이드바에 반영 (recipes.ts 주석 참고)
  return { ok: true };
}

export async function updateCategory(
  _prev: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  const id = parseCategoryId(formData.get("id"));
  const name = readName(formData);
  if (id === null) return { ok: false, error: "잘못된 요청입니다." };
  const invalid = validateName(name);
  if (invalid) return { ok: false, error: invalid };

  const result = await renameCategory(id, name);
  if (result === "not-found") return { ok: false, error: "이미 삭제되었거나 없는 카테고리입니다." };
  if (result === "duplicate") return { ok: false, error: DUPLICATE_ERROR };

  updateTag(CATEGORIES_TAG);
  revalidatePath("/", "layout"); // 모든 페이지의 사이드바에 반영 (recipes.ts 주석 참고)
  return { ok: true };
}

export async function deleteCategory(id: number): Promise<CategoryFormState> {
  // 서버 액션은 누구나 POST로 호출할 수 있으므로 값의 형식을 다시 검사
  if (!Number.isSafeInteger(id) || id < 1) return { ok: false, error: "잘못된 요청입니다." };

  const removed = await removeCategory(id);
  if (!removed) return { ok: false, error: "이미 삭제되었거나 없는 카테고리입니다." };

  updateTag(CATEGORIES_TAG);
  revalidatePath("/", "layout"); // 모든 페이지의 사이드바에 반영 (recipes.ts 주석 참고)
  return { ok: true };
}
