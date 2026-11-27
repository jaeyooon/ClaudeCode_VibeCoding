"use client";

import { useActionState, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createRecipe, deleteRecipe, updateRecipe, type RecipeFormState } from "@/app/actions/recipes";
import { getRecipeImage, RECIPE_LIMITS, type Category, type Recipe } from "@/lib/recipes";
import ConfirmDeleteModal from "@/components/ui/ConfirmDeleteModal";
import FormField, { errorProps } from "@/components/ui/FormField";
import RecipeThumbnail from "./RecipeThumbnail";
import VideoPreview from "./VideoPreview";
import { useOpenGraphImage } from "./useOpenGraphImage";

type Mode = "create" | "view" | "edit";

/** http(s) 링크만 클릭할 수 있게 함 (javascript: 같은 주소 차단) */
function isHttpUrl(value: string) {
  return /^https?:\/\//i.test(value.trim());
}

type RecipeFormProps = {
  categories: Category[];
  /** 넘기면 보기 모드로 시작: 등록된 내용을 같은 양식에 채워 보여 주고, 수정·삭제 가능 */
  recipe?: Recipe;
  /** 등록 폼에서 처음부터 골라 둘 카테고리 (카테고리 페이지의 "+ 레시피"로 들어온 경우) */
  defaultCategoryId?: number;
};

export default function RecipeForm({ categories, recipe, defaultCategoryId }: RecipeFormProps) {
  const [editing, setEditing] = useState(false);
  // 폼을 새로 그릴 때마다 증가 → 입력값·오류를 초기화
  const [session, setSession] = useState(0);
  const mode: Mode = !recipe ? "create" : editing ? "edit" : "view";

  function reset() {
    setEditing(false);
    setSession((s) => s + 1);
  }

  /**
   * Cache Components에서는 다른 페이지로 이동해도 이 페이지를 없애지 않고 숨겨 두었다가(React <Activity>)
   * 돌아오면 이전 상태 그대로 다시 보여 줌. 그러면 수정 전 링크·입력값이 남아 보이므로,
   * 페이지가 숨겨질 때 수정 상태를 풀고 폼을 초기화함 (등록 페이지도 저장 후 돌아오면 빈 양식).
   */
  useLayoutEffect(() => reset, []);

  // 저장된 내용이 바뀌면(수정 시각이 바뀌면) 폼을 새로 그려 최신 내용으로 채움
  const version = recipe ? (recipe.updatedAt ?? recipe.createdAt) : "new";

  return (
    <RecipeFormBody
      // 미리 고를 카테고리가 바뀌면(다른 카테고리에서 들어오면) 폼을 새로 그려 선택을 반영
      key={`${version}-${defaultCategoryId ?? ""}-${session}`}
      mode={mode}
      categories={categories}
      recipe={recipe}
      defaultCategoryId={defaultCategoryId}
      onEdit={() => setEditing(true)}
      onCancel={reset}
    />
  );
}

type BodyProps = RecipeFormProps & {
  mode: Mode;
  onEdit: () => void;
  /** 수정 취소 → 보기 모드로 (저장에 성공하면 서버 액션이 인덱스 페이지로 이동) */
  onCancel: () => void;
};

function RecipeFormBody({ mode, categories, recipe, defaultCategoryId, onEdit, onCancel }: BodyProps) {
  const router = useRouter();
  const readOnly = mode === "view";

  // 저장 버튼의 disabled는 다시 그려진 뒤에야 적용되므로, 그 사이의 빠른 연속 클릭·Enter를 따로 막음
  const submitting = useRef(false);
  // 성공하면 서버 액션이 페이지를 이동시킴 (등록 → 카테고리 페이지, 수정 → 인덱스 페이지)
  const [state, formAction, pending] = useActionState<RecipeFormState, FormData>(async (prev, formData) => {
    try {
      return await (mode === "edit" ? updateRecipe(prev, formData) : createRecipe(prev, formData));
    } finally {
      submitting.current = false;
    }
  }, {});

  function preventDoubleSubmit(e: FormEvent<HTMLFormElement>) {
    if (submitting.current) e.preventDefault();
    else submitting.current = true;
  }
  const [videoUrl, setVideoUrl] = useState(recipe?.video?.url ?? "");
  const [confirmDelete, setConfirmDelete] = useState(false);

  // 저장된 링크 그대로면 저장된 썸네일을, 새로 입력한 링크면 오픈 그래프로 미리 불러온 썸네일을 씀
  const linkChanged = videoUrl.trim() !== (recipe?.video?.url ?? "");
  const og = useOpenGraphImage(linkChanged ? videoUrl : "");
  const previewImage = !linkChanged && recipe
    ? getRecipeImage(recipe)
    : (og.image ??
      getRecipeImage({ image: recipe?.image, video: videoUrl ? { url: videoUrl, thumbnail: null, title: null } : null }));

  const errors = state.errors ?? {};
  const values = state.values ?? {
    name: recipe?.name,
    category:
      recipe?.categoryId != null
        ? String(recipe.categoryId)
        : defaultCategoryId !== undefined
          ? String(defaultCategoryId)
          : undefined,
    ingredients: recipe?.ingredients,
    steps: recipe?.steps,
  };
  // 레시피의 카테고리가 삭제됐으면 선택 상자에 따로 표시
  const categoryMissing = recipe !== undefined && !categories.some((c) => c.id === recipe.categoryId);

  return (
    <form action={formAction} onSubmit={preventDoubleSubmit} noValidate className="card flex max-w-[640px] flex-col gap-6 p-5 sm:p-7">
      {mode === "edit" && <input type="hidden" name="id" value={recipe!.id} />}

      <FormField label="요리 이름" htmlFor="name" error={errors.name}>
        <input
          id="name"
          name="name"
          type="text"
          required
          readOnly={readOnly}
          maxLength={RECIPE_LIMITS.name}
          defaultValue={values.name}
          placeholder="예) 김치찌개"
          className="field"
          {...errorProps("name", errors.name)}
        />
      </FormField>

      <FormField label="카테고리" htmlFor="category" error={errors.category}>
        <select
          id="category"
          name="category"
          required
          // select에는 readOnly가 없어 보기 모드에서는 disabled로 고정
          disabled={readOnly}
          defaultValue={values.category ?? ""}
          className="field field-select"
          {...errorProps("category", errors.category)}
        >
          <option value="" disabled>
            카테고리를 선택하세요
          </option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
          {categoryMissing && recipe.categoryId !== null && (
            <option value={recipe.categoryId} disabled>
              삭제된 카테고리
            </option>
          )}
        </select>
      </FormField>

      <FormField label="재료" htmlFor="ingredients" error={errors.ingredients}>
        <input
          id="ingredients"
          name="ingredients"
          type="text"
          required
          readOnly={readOnly}
          maxLength={RECIPE_LIMITS.ingredients}
          defaultValue={values.ingredients}
          placeholder="예) 김치 200g, 돼지고기 150g, 두부 1/2모"
          // 보기 모드에서는 아래의 줄바꿈 칸으로 대신 보여 줌
          className={`field ${readOnly ? "hidden" : ""}`}
          {...errorProps("ingredients", errors.ingredients)}
        />
        {/* 보기 모드: 한 줄 입력칸은 긴 재료가 잘리므로 여러 줄로 전부 보여 줌 (모든 화면 크기) */}
        {readOnly && (
          <p className="field leading-[1.6] break-words whitespace-pre-wrap" aria-label="재료">
            {values.ingredients}
          </p>
        )}
      </FormField>

      <FormField label="조리 순서" htmlFor="steps" error={errors.steps}>
        <textarea
          id="steps"
          name="steps"
          required
          readOnly={readOnly}
          rows={10}
          maxLength={RECIPE_LIMITS.steps}
          defaultValue={values.steps}
          placeholder={"1. 돼지고기를 볶는다.\n2. 김치를 넣고 함께 볶는다.\n3. 물을 붓고 끓인다."}
          className="field resize-y leading-[1.6]"
          {...errorProps("steps", errors.steps)}
        />
      </FormField>

      <FormField label="참고한 동영상 링크" htmlFor="videoUrl" error={errors.videoUrl}>
        {readOnly && isHttpUrl(videoUrl) ? (
          // 보기 모드: 입력칸 모양의 링크. 칸 전체를 클릭하면 새 탭에서 엶 (호버 효과는 globals.css)
          <a
            id="videoUrl"
            href={videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="field field-link block break-all"
          >
            {videoUrl}
          </a>
        ) : (
          <input
            id="videoUrl"
            name="videoUrl"
            type="url"
            readOnly={readOnly}
            maxLength={RECIPE_LIMITS.videoUrl}
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder={readOnly ? "등록된 링크가 없습니다." : "https://www.youtube.com/watch?v=..."}
            className="field"
            {...errorProps("videoUrl", errors.videoUrl)}
          />
        )}
        <VideoPreview url={videoUrl} />
      </FormField>

      <div className="flex flex-col gap-2">
        <p className="text-[15px] font-bold">대표 이미지</p>
        <div className="overflow-hidden rounded-[var(--radius-field)] border border-[var(--border)]">
          <RecipeThumbnail
            src={previewImage}
            alt={recipe ? `${recipe.name} 대표 이미지` : "레시피 대표 이미지 미리보기"}
            sizes="640px"
          />
        </div>
        {!readOnly && (
          <p className="text-[13px] leading-[1.4] text-[var(--text-sub)]">
            {og.loading
              ? "링크의 썸네일을 불러오는 중…"
              : "링크의 썸네일(오픈 그래프 이미지)이 대표 이미지로 저장됩니다. 링크가 없으면 기본 이미지가 표시됩니다."}
          </p>
        )}
      </div>

      {state.formError && (
        <p role="alert" className="text-[13px] leading-[1.4] text-[var(--error)]">
          {state.formError}
        </p>
      )}

      {mode === "create" && (
        <button type="submit" disabled={pending} className="btn btn-primary mt-1 w-full px-6 py-3.5 text-[16px]">
          {pending ? "저장 중…" : "저장"}
        </button>
      )}

      {/* 보기 모드: 수정·삭제 / 수정 모드: 수정 버튼 자리에 확인 버튼 */}
      {mode === "view" && (
        <div className="mt-1 flex gap-2">
          <button type="button" onClick={onEdit} className="btn btn-primary flex-1 px-6 py-3.5 text-[16px]">
            수정
          </button>
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            aria-haspopup="dialog"
            className="btn btn-danger flex-1 px-6 py-3.5 text-[16px]"
          >
            삭제
          </button>
        </div>
      )}
      {mode === "edit" && (
        <div className="mt-1 flex gap-2">
          <button type="submit" disabled={pending} className="btn btn-primary flex-1 px-6 py-3.5 text-[16px]">
            {pending ? "저장 중…" : "확인"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={pending}
            className="btn btn-secondary flex-1 px-6 py-3.5 text-[16px]"
          >
            취소
          </button>
        </div>
      )}

      {recipe && (
        <ConfirmDeleteModal
          open={confirmDelete}
          onClose={() => setConfirmDelete(false)}
          title="레시피 삭제"
          message={
            <>
              <strong className="font-bold">‘{recipe.name}’</strong> 레시피를 삭제할까요?
            </>
          }
          onConfirm={() => deleteRecipe(recipe.id)}
          onDeleted={() =>
            // 레시피가 있던 카테고리 페이지로 이동 (카테고리가 지워졌으면 전체 목록)
            router.replace(categoryMissing ? "/" : `/category/${recipe.categoryId}`)
          }
        />
      )}
    </form>
  );
}
