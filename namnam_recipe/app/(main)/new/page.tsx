import type { Metadata } from "next";
import RecipeForm from "@/components/RecipeForm";
import { getCategories } from "@/lib/categories";

export const metadata: Metadata = {
  title: "새 레시피 등록 | My Recipe",
};

export default async function NewRecipePage() {
  const categories = await getCategories();

  return (
    <section className="flex flex-col gap-7">
      <div className="flex flex-col gap-1">
        <h1 className="text-[22px] leading-[1.3] font-bold sm:text-[26px]">새 레시피 등록</h1>
        <p className="text-[13px] leading-[1.4] text-[var(--text-sub)]">나만의 레시피를 기록해 보세요.</p>
      </div>
      <RecipeForm categories={categories} />
    </section>
  );
}
