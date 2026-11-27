import { Suspense } from "react";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { notFound } from "next/navigation";
import RecipeForm from "@/components/recipe/RecipeForm";
import { getCategories } from "@/lib/categories";
import { getRecipe } from "@/lib/recipe-store";
import { parseId } from "@/lib/recipes";

export async function generateMetadata({ params }: PageProps<"/recipes/[recipeId]">): Promise<Metadata> {
  const recipe = await findRecipe((await params).recipeId);
  // 없는 레시피면 제목을 비워 앱 이름만 표시 (app/layout.tsx의 title.default)
  return recipe
    ? pageMetadata({
        title: recipe.name,
        description: `${recipe.name} 레시피의 재료와 조리 순서`,
        path: `/recipes/${recipe.id}`,
      })
    : {};
}

/** params는 Suspense 안에서 기다림 (카테고리 페이지와 같은 이유) */
export default function RecipePage({ params }: PageProps<"/recipes/[recipeId]">) {
  return (
    <Suspense fallback={<p className="py-16 text-center text-[var(--text-sub)]">불러오는 중…</p>}>
      <RecipeDetail params={params} />
    </Suspense>
  );
}

async function RecipeDetail({ params }: Pick<PageProps<"/recipes/[recipeId]">, "params">) {
  const recipe = await findRecipe((await params).recipeId);
  if (!recipe) notFound();

  const categories = await getCategories();
  const registeredAt = new Date(recipe.createdAt).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul" });

  return (
    <section className="flex flex-col gap-7">
      <div className="flex flex-col gap-1">
        <h1 className="text-[22px] leading-[1.3] font-bold break-words sm:text-[26px]">{recipe.name}</h1>
        <p className="text-[13px] leading-[1.4] text-[var(--text-sub)]">{registeredAt} 등록</p>
      </div>
      <RecipeForm categories={categories} recipe={recipe} />
    </section>
  );
}

async function findRecipe(param: string) {
  const id = parseId(param);
  return id === null ? undefined : getRecipe(id);
}
