import { Suspense } from "react";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import RecipeSection from "@/components/recipe/RecipeSection";
import { getRecipes } from "@/lib/recipe-store";

export const metadata: Metadata = pageMetadata({ path: "/" });

export default function Home() {
  // 레시피는 로그인한 유저의 것만 불러오므로(쿠키 확인) Suspense로 감쌈
  return (
    <Suspense fallback={<p className="py-16 text-center text-[var(--text-sub)]">불러오는 중…</p>}>
      <AllRecipes />
    </Suspense>
  );
}

async function AllRecipes() {
  return <RecipeSection title="전체" recipes={await getRecipes()} />;
}
