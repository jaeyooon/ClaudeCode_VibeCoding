"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getCategory } from "@/lib/categories";
import { fetchOpenGraph, OpenGraphError, parseHttpUrl } from "@/lib/opengraph";
import {
  addRecipe,
  readRecipe,
  RECIPES_TAG,
  removeRecipe,
  updateRecipe as saveRecipe,
  type RecipeInput,
} from "@/lib/recipe-store";
import { parseId, RECIPE_LIMITS, type RecipeVideo } from "@/lib/recipes";

export type RecipeField = "name" | "category" | "ingredients" | "steps" | "videoUrl";

export type RecipeFormState = {
  /** 입력칸별 오류 문구 (등록·수정 모두 성공하면 페이지를 이동하므로, 돌아오는 state는 오류일 때뿐) */
  errors?: Partial<Record<RecipeField, string>>;
  /** 오류가 났을 때 입력값을 되살리기 위한 값 */
  values?: Partial<Record<RecipeField, string>>;
  /** 칸과 무관한 오류 (예: 이미 삭제된 레시피) */
  formError?: string;
};

function text(formData: FormData, key: RecipeField): string {
  // 브라우저 폼은 줄바꿈을 \r\n으로 보내므로 \n으로 통일
  return String(formData.get(key) ?? "").replace(/\r\n?/g, "\n").trim();
}

type Validated =
  | { ok: true; values: Record<RecipeField, string>; categoryId: number }
  | { ok: false; state: RecipeFormState };

/** 등록·수정 공통 입력 검사 */
async function validate(formData: FormData): Promise<Validated> {
  const values = {
    name: text(formData, "name"),
    category: text(formData, "category"),
    ingredients: text(formData, "ingredients"),
    steps: text(formData, "steps"),
    videoUrl: text(formData, "videoUrl"),
  };
  const errors: RecipeFormState["errors"] = {};

  if (!values.name) errors.name = "요리 이름을 입력해 주세요.";
  else if (values.name.length > RECIPE_LIMITS.name) errors.name = `요리 이름은 ${RECIPE_LIMITS.name}자 이내로 입력해 주세요.`;

  const categoryId = parseId(values.category);
  if (categoryId === null) errors.category = "카테고리를 선택해 주세요.";
  else if (!(await getCategory(categoryId))) errors.category = "삭제된 카테고리입니다. 다시 선택해 주세요.";

  if (!values.ingredients) errors.ingredients = "재료를 입력해 주세요.";
  else if (values.ingredients.length > RECIPE_LIMITS.ingredients) errors.ingredients = `재료는 ${RECIPE_LIMITS.ingredients}자 이내로 입력해 주세요.`;

  if (!values.steps) errors.steps = "조리 순서를 입력해 주세요.";
  else if (values.steps.length > RECIPE_LIMITS.steps) errors.steps = `조리 순서는 ${RECIPE_LIMITS.steps}자 이내로 입력해 주세요.`;

  if (values.videoUrl) {
    if (values.videoUrl.length > RECIPE_LIMITS.videoUrl) errors.videoUrl = "링크가 너무 깁니다.";
    else {
      try {
        parseHttpUrl(values.videoUrl);
      } catch (error) {
        errors.videoUrl = error instanceof OpenGraphError ? error.message : "올바른 링크 주소가 아닙니다.";
      }
    }
  }

  if (Object.keys(errors).length > 0) return { ok: false, state: { errors, values } };
  return { ok: true, values, categoryId: categoryId! };
}

/** 목록·카테고리·상세 페이지가 바뀐 레시피를 바로 보도록 캐시 갱신 */
function refreshRecipes() {
  updateTag(RECIPES_TAG);
  // 빌드 때 미리 만든 페이지 중 아직 열지 않은 페이지도 다음 방문 때 새로 그리도록
  revalidatePath("/", "layout");
}

export async function createRecipe(_prev: RecipeFormState, formData: FormData): Promise<RecipeFormState> {
  const result = await validate(formData);
  if (!result.ok) return result.state;
  const { values, categoryId } = result;

  const recipe = await addRecipe({
    name: values.name,
    categoryId,
    ingredients: values.ingredients,
    steps: values.steps,
    video: values.videoUrl ? await collectVideo(values.videoUrl) : null,
  });

  refreshRecipes();
  // 저장한 레시피가 보이는 카테고리 페이지로 이동
  redirect(`/category/${recipe.categoryId}`);
}

export async function updateRecipe(_prev: RecipeFormState, formData: FormData): Promise<RecipeFormState> {
  const id = parseId(formData.get("id"));
  const current = id === null ? undefined : await readRecipe(id);
  if (!current) return { formError: "이미 삭제되었거나 없는 레시피입니다." };

  const result = await validate(formData);
  if (!result.ok) return result.state;
  const { values, categoryId } = result;

  // 링크를 바꾸지 않았으면 저장해 둔 썸네일을 그대로 쓰고, 바꿨을 때만 오픈 그래프를 다시 수집
  let video: RecipeVideo | null = null;
  if (values.videoUrl) {
    video = values.videoUrl === current.video?.url ? current.video : await collectVideo(values.videoUrl);
  }

  const input: RecipeInput = {
    name: values.name,
    categoryId,
    ingredients: values.ingredients,
    steps: values.steps,
    image: current.image,
    video,
  };
  if (!(await saveRecipe(current.id, input))) return { formError: "이미 삭제되었거나 없는 레시피입니다." };

  refreshRecipes();
  // 수정을 마치면 인덱스 페이지로 이동
  redirect("/");
}

export async function deleteRecipe(id: number): Promise<{ ok: boolean; error?: string }> {
  // 서버 액션은 누구나 POST로 호출할 수 있으므로 값의 형식을 다시 검사
  if (!Number.isSafeInteger(id) || id < 1) return { ok: false, error: "잘못된 요청입니다." };

  const removed = await removeRecipe(id);
  if (!removed) return { ok: false, error: "이미 삭제되었거나 없는 레시피입니다." };

  refreshRecipes();
  return { ok: true };
}

/**
 * 오픈 그래프로 썸네일·정식 링크 주소를 수집.
 * 사이트가 응답하지 않아도 레시피 저장은 막지 않고, 입력한 링크만 보관함.
 */
async function collectVideo(url: string): Promise<RecipeVideo> {
  try {
    const og = await fetchOpenGraph(url);
    return { url: og.url, thumbnail: og.image, title: og.title };
  } catch {
    return { url, thumbnail: null, title: null };
  }
}
