import { getCategory } from "@/lib/categories";
import { getRecipeImage, type Recipe } from "@/lib/recipes";
import DeleteRecipeButton from "./DeleteRecipeButton";
import RecipeThumbnail from "./RecipeThumbnail";
import ViewRecipeButton from "./ViewRecipeButton";

export default async function RecipeCard({ recipe }: { recipe: Recipe }) {
  // 카테고리가 삭제됐으면 태그를 표시하지 않음
  const category = recipe.categoryId === null ? undefined : await getCategory(recipe.categoryId);

  return (
    <article className="card card-hover relative flex flex-col overflow-hidden">
      {/* 마우스를 올리면 우측 상단에 휴지통 버튼 표시 */}
      <DeleteRecipeButton recipeId={recipe.id} recipeName={recipe.name} />
      <RecipeThumbnail
        src={getRecipeImage(recipe)}
        alt={recipe.name}
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      />
      <div className="flex flex-1 flex-col gap-3.5 p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="min-w-0 text-[20px] leading-[1.4] font-bold break-words">{recipe.name}</h2>
          {category && (
            <span className="shrink-0 rounded-[var(--radius-badge)] bg-[var(--tag-bg)] px-2.5 py-1 text-[13px] leading-[1.4] font-bold text-[var(--tag-text)]">
              {category.name}
            </span>
          )}
        </div>
        <ViewRecipeButton recipeId={recipe.id} recipeName={recipe.name} />
      </div>
    </article>
  );
}
