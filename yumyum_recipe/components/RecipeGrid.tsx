import type { Recipe } from "@/lib/recipes";
import RecipeCard from "./RecipeCard";

export default function RecipeGrid({ recipes }: { recipes: Recipe[] }) {
  if (recipes.length === 0) {
    return (
      <div className="card flex flex-col items-center gap-2 px-5 py-16 text-center">
        <span className="text-[40px]" aria-hidden="true">🍽️</span>
        <p className="font-bold">등록된 레시피가 없습니다.</p>
        <p className="text-[13px] text-[var(--text-sub)]">새 레시피를 추가해 보세요.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {recipes.map((recipe) => (
        <RecipeCard key={recipe.id} recipe={recipe} />
      ))}
    </div>
  );
}
