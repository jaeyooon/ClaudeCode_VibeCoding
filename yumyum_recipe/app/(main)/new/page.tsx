import { Suspense } from "react";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import RecipeForm from "@/components/recipe/RecipeForm";
import { getCategories } from "@/lib/categories";
import { parseCategoryId } from "@/lib/recipes";

export const metadata: Metadata = pageMetadata({
  title: "새 레시피 등록",
  description: "재료와 조리 순서, 참고할 유튜브 영상을 담아 새 레시피를 등록하세요.",
  path: "/new",
});

export default function NewRecipePage({ searchParams }: PageProps<"/new">) {
  return (
    <section className="flex flex-col gap-7">
      <div className="flex flex-col gap-1">
        <h1 className="text-[22px] leading-[1.3] font-bold sm:text-[26px]">새 레시피 등록</h1>
        <p className="text-[13px] leading-[1.4] text-[var(--text-sub)]">나만의 레시피를 기록해 보세요.</p>
      </div>
      {/* 카테고리 선택지는 로그인한 유저의 것만 불러오므로(쿠키 확인) Suspense로 감쌈 */}
      <Suspense fallback={<p className="py-16 text-center text-[var(--text-sub)]">불러오는 중…</p>}>
        <NewRecipeForm searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function NewRecipeForm({ searchParams }: Pick<PageProps<"/new">, "searchParams">) {
  const categories = await getCategories();
  // ?category=번호 로 들어오면(카테고리 페이지의 "+ 레시피") 그 카테고리를 미리 선택.
  // 내 카테고리에 없는 번호면 무시
  const id = parseCategoryId((await searchParams).category);
  const defaultCategoryId = categories.some((c) => c.id === id) ? id! : undefined;

  return <RecipeForm categories={categories} defaultCategoryId={defaultCategoryId} />;
}
