import { getYoutubeThumbnailUrl, getYoutubeVideoId } from "./youtube";

/** 카테고리 목록은 lib/categories.ts(서버 전용 저장소)에서 불러옴 */
export type Category = { id: number; name: string };
export type CategoryId = Category["id"];

/** 주소·폼에서 받은 값을 카테고리 번호로 변환. 1 이상의 정수가 아니면 null */
export function parseCategoryId(value: unknown): CategoryId | null {
  return typeof value === "string" && /^[1-9]\d{0,8}$/.test(value) ? Number(value) : null;
}

export type Recipe = {
  id: number;
  name: string;
  categoryId: CategoryId;
  /** 직접 지정한 이미지. 없으면 동영상 썸네일 → 기본 이미지 순으로 사용 */
  image?: string;
  youtubeUrl: string;
};

export const DEFAULT_RECIPE_IMAGE = "/recipes/default.svg";

/** 대표 이미지 결정: 지정 이미지 → 유튜브 썸네일 → 기본 이미지 */
export function getRecipeImage({ image, youtubeUrl }: Pick<Recipe, "image" | "youtubeUrl">): string {
  if (image) return image;
  const videoId = getYoutubeVideoId(youtubeUrl);
  return videoId ? getYoutubeThumbnailUrl(videoId) : DEFAULT_RECIPE_IMAGE;
}

const youtubeSearch = (query: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;

export const recipes: Recipe[] = [
  { id: 1, name: "김치찌개", categoryId: 1, image: "/recipes/kimchi-jjigae.svg", youtubeUrl: youtubeSearch("김치찌개 레시피") },
  { id: 2, name: "비빔밥", categoryId: 1, image: "/recipes/bibimbap.svg", youtubeUrl: youtubeSearch("비빔밥 레시피") },
  { id: 3, name: "불고기", categoryId: 1, image: "/recipes/bulgogi.svg", youtubeUrl: youtubeSearch("불고기 레시피") },
];

export function getRecipesByCategory(categoryId: CategoryId): Recipe[] {
  return recipes.filter((r) => r.categoryId === categoryId);
}
