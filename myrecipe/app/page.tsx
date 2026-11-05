import RecipeSection from "@/components/RecipeSection";
import { recipes } from "@/lib/recipes";

export default function Home() {
  return <RecipeSection title="전체" recipes={recipes} />;
}
