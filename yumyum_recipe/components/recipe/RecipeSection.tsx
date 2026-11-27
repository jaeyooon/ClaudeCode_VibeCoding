import type { ReactNode } from "react";
import Link from "next/link";
import type { Recipe } from "@/lib/recipes";
import RecipeGrid from "./RecipeGrid";

type RecipeSectionProps = {
  title: string;
  recipes: Recipe[];
  /** 제목(레시피 개수) 오른쪽에 둘 버튼 (카테고리 페이지의 모바일 수정·삭제) */
  actions?: ReactNode;
  /**
   * 카테고리 페이지의 카테고리 번호. 넘기면 제목 줄의 "+ 레시피"로 간 등록 폼에서 이 카테고리를 미리 선택
   */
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
        {/* 인덱스·카테고리 페이지 공통: 제목 줄 오른쪽 끝의 레시피 등록 버튼 */}
        <Link
          href={categoryId === undefined ? "/new" : `/new?category=${categoryId}`}
          aria-label={categoryId === undefined ? "레시피 추가" : `${title} 카테고리에 레시피 추가`}
          className="btn btn-primary ml-auto shrink-0 px-3.5 py-2 text-[14px] whitespace-nowrap"
        >
          + 레시피
        </Link>
      </div>
      <RecipeGrid recipes={recipes} />
    </section>
  );
}
