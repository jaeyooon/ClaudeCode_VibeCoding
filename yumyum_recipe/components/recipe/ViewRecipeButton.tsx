import Link from "next/link";

export default function ViewRecipeButton({ recipeId, recipeName }: { recipeId: number; recipeName: string }) {
  return (
    <Link
      href={`/recipes/${recipeId}`}
      aria-label={`${recipeName} 레시피 확인`}
      className="btn btn-secondary mt-auto w-full px-6 py-3 text-[15px]"
    >
      레시피 확인
    </Link>
  );
}
