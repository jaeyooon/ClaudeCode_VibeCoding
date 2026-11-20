import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryActions from "@/components/CategoryActions";
import RecipeSection from "@/components/RecipeSection";
import { getCategories, getCategory } from "@/lib/categories";
import { getRecipesByCategory } from "@/lib/recipe-store";
import { parseCategoryId } from "@/lib/recipes";

// 빌드 시점의 카테고리는 미리 생성. 이후 추가된 카테고리는 첫 요청 때 생성됨
export async function generateStaticParams() {
  const categories = await getCategories();
  // Cache Components에서는 최소 1개가 필요해 카테고리가 없으면 자리표시 번호를 넘김 (없는 번호 → 404)
  return categories.length > 0 ? categories.map((c) => ({ categoryId: String(c.id) })) : [{ categoryId: "0" }];
}

export async function generateMetadata({
  params,
}: PageProps<"/category/[categoryId]">): Promise<Metadata> {
  const category = await findCategory((await params).categoryId);
  // 없는 카테고리면 제목을 비워 앱 이름만 표시 (app/layout.tsx의 title.default)
  return category ? { title: category.name } : {};
}

/**
 * params는 Suspense 안에서 기다려야 함 (Cache Components + Partial Prefetching).
 * 빌드 때 몰랐던 카테고리도 페이지 틀을 먼저 보여 주고 내용을 이어서 채움.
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
