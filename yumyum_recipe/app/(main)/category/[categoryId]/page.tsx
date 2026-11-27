import { Suspense } from "react";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { notFound } from "next/navigation";
import CategoryActions from "@/components/category/CategoryActions";
import RecipeSection from "@/components/recipe/RecipeSection";
import { getCategory } from "@/lib/categories";
import { getRecipesByCategory } from "@/lib/recipe-store";
import { parseCategoryId } from "@/lib/recipes";

export async function generateMetadata({
  params,
}: PageProps<"/category/[categoryId]">): Promise<Metadata> {
  const category = await findCategory((await params).categoryId);
  // 없는 카테고리면 제목을 비워 앱 이름만 표시 (app/layout.tsx의 title.default)
  return category
    ? pageMetadata({
        title: category.name,
        description: `${category.name} 카테고리에 저장한 레시피 모음`,
        path: `/category/${category.id}`,
      })
    : {};
}

/**
 * params는 Suspense 안에서 기다려야 함 (Cache Components + Partial Prefetching).
 * 카테고리·레시피는 로그인한 유저의 것만 불러오므로(쿠키 확인) 빌드 때 미리 만들지 않고,
 * 요청 때 페이지 틀을 먼저 보여 주고 내용을 이어서 채움.
 */
export default function CategoryPage({ params }: PageProps<"/category/[categoryId]">) {
  return (
    <Suspense fallback={<p className="py-16 text-center text-[var(--text-sub)]">불러오는 중…</p>}>
      <CategoryContent params={params} />
    </Suspense>
  );
}

async function CategoryContent({ params }: Pick<PageProps<"/category/[categoryId]">, "params">) {
  const category = await findCategory((await params).categoryId);
  if (!category) notFound();

  return (
    <RecipeSection
      title={category.name}
      recipes={await getRecipesByCategory(category.id)}
      categoryId={category.id}
      // 모바일에서만 제목 오른쪽에 수정·삭제 버튼 (데스크톱은 사이드바에서)
      actions={<CategoryActions category={category} />}
    />
  );
}

/** 주소의 번호로 카테고리를 찾음. 숫자가 아니거나 없는 번호면 undefined */
async function findCategory(param: string) {
  const id = parseCategoryId(param);
  return id === null ? undefined : getCategory(id);
}
