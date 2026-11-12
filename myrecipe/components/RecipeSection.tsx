import type { Recipe } from "@/lib/recipes";
import RecipeGrid from "./RecipeGrid";

/** 제목(레시피 개수 포함) + 레시피 그리드. 인덱스와 카테고리 페이지가 함께 사용 */
export default function RecipeSection({ title, recipes }: { title: string; recipes: Recipe[] }) {
  return (
    <section className="flex flex-col gap-7">
      <h1 className="flex items-center gap-2 text-[22px] leading-[1.3] font-bold sm:text-[26px]">
        <span className="min-w-0 break-words">{title}</span>
        <span className="shrink-0 rounded-[var(--radius-badge)] bg-[var(--sub-accent)] px-2.5 py-0.5 text-[13px] leading-[1.4] font-bold">
          {recipes.length}
        </span>
      </h1>
      <RecipeGrid recipes={recipes} />
    </section>
  );
}
