import { getYoutubeThumbnailUrl, getYoutubeVideoId } from "./youtube";

/**
 * 레시피·카테고리 타입과 공통 함수 (서버·브라우저 모두 사용).
 * 실제 데이터는 서버 전용 저장소에서 불러옴: lib/categories.ts, lib/recipe-store.ts
 */
export type Category = { id: number; name: string };
export type CategoryId = Category["id"];

/** 주소·폼에서 받은 값을 번호로 변환. 1 이상의 정수가 아니면 null */
export function parseId(value: unknown): number | null {
  return typeof value === "string" && /^[1-9]\d{0,8}$/.test(value) ? Number(value) : null;
}

export const parseCategoryId: (value: unknown) => CategoryId | null = parseId;

/** 참고 동영상 링크 + 저장할 때 오픈 그래프로 수집한 정보 */
export type RecipeVideo = {
  url: string;
  thumbnail: string | null;
  title: string | null;
};

export type Recipe = {
  id: number;
  name: string;
  /** 카테고리가 삭제되면 null (DB 외래키 ON DELETE SET NULL) */
  categoryId: CategoryId | null;
  ingredients: string;
  steps: string;
  /** 직접 지정한 이미지. 없으면 동영상 썸네일 → 기본 이미지 순으로 사용 */
  image?: string;
  video: RecipeVideo | null;
  createdAt: string;
  /** 마지막으로 수정한 시각 (수정한 적 없으면 없음) */
  updatedAt?: string;
};

export const DEFAULT_RECIPE_IMAGE = "/recipes/default.svg";

/** 대표 이미지 결정: 지정 이미지 → 저장된 동영상 썸네일 → 유튜브 주소로 만든 썸네일 → 기본 이미지 */
export function getRecipeImage({ image, video }: Partial<Pick<Recipe, "image" | "video">>): string {
  if (image) return image;
  if (video?.thumbnail) return video.thumbnail;
  const videoId = video ? getYoutubeVideoId(video.url) : null;
  return videoId ? getYoutubeThumbnailUrl(videoId) : DEFAULT_RECIPE_IMAGE;
}

/** 입력 글자 수 제한 (폼과 서버 액션이 함께 사용) */
export const RECIPE_LIMITS = { name: 50, ingredients: 2000, steps: 5000, videoUrl: 2000 } as const;
