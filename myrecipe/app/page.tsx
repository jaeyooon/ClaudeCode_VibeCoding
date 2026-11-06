import RecipeSection from "@/components/RecipeSection";
import { getRecipes } from "@/lib/recipe-store";

export default async function Home() {
  return <RecipeSection title="전체" recipes={await getRecipes()} />;
}
