import type { ReactNode } from "react";
import type { Recipe } from "@/lib/recipes";
import RecipeGrid from "./RecipeGrid";

type RecipeSectionProps = {
  title: string;
  recipes: Recipe[];
  /** 제목(레시피 개수) 오른쪽에 둘 버튼 (카테고리 페이지의 모바일 수정·삭제) */
  actions?: ReactNode;
  /** 카테고리 페이지의 카테고리 번호 (레시피가 없을 때 "레시피 추가"에서 미리 선택) */
  categoryId?: number;
};

/** 제목(레시피 개수 포함) + 레시피 그리드. 인덱스와 카테고리 페이지가 함께 사용 */
export default function RecipeSection({ title, recipes, actions, categoryId }: RecipeSectionProps) {
  return (
    <section className="flex flex-col gap-7">
      <div className="flex items-center gap-2">
        <h1 className="flex min-w-0 items-center gap-2 text-[22px] leading-[1.3] font-bold sm:text-[26px]">
          <span className="min-w-0 break-words">{title}</span>
          <span className="shrink-0 rounded-[var(--radius-badge)] bg-[var(--sub-accent)] px-2.5 py-0.5 text-[13px] leading-[1.4] font-bold">
            {recipes.length}
          </span>
        </h1>
        {actions}
      </div>
      <RecipeGrid recipes={recipes} categoryId={categoryId} />
    </section>
  );
}
