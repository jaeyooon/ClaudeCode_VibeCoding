export default function ViewRecipeButton({ recipeName }: { recipeName: string }) {
  return (
    <button
      type="button"
      aria-label={`${recipeName} 레시피 확인`}
      className="btn btn-secondary mt-auto w-full px-6 py-3 text-[15px]"
    >
      레시피 확인
    </button>
  );
}
