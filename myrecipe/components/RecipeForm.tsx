"use client";

import { useState, type FormEvent } from "react";
import { getRecipeImage, type Category } from "@/lib/recipes";
import FormField from "./FormField";
import RecipeThumbnail from "./RecipeThumbnail";
import VideoPreview from "./VideoPreview";

export default function RecipeForm({ categories }: { categories: Category[] }) {
  const [videoUrl, setVideoUrl] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // TODO: 저장 로직(서버 액션 / DB) 연결
  }

  return (
    <form onSubmit={handleSubmit} className="card flex max-w-[640px] flex-col gap-6 p-5 sm:p-7">
      <FormField label="요리 이름" htmlFor="name">
        <input id="name" name="name" type="text" required placeholder="예) 김치찌개" className="field" />
      </FormField>

      <FormField label="카테고리" htmlFor="category">
        <select id="category" name="category" required defaultValue="" className="field field-select">
          <option value="" disabled>
            카테고리를 선택하세요
          </option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </FormField>

      <FormField label="재료" htmlFor="ingredients">
        <input
          id="ingredients"
          name="ingredients"
          type="text"
          required
          placeholder="예) 김치 200g, 돼지고기 150g, 두부 1/2모"
          className="field"
        />
      </FormField>

      <FormField label="조리 순서" htmlFor="steps">
        <textarea
          id="steps"
          name="steps"
          required
          rows={10}
          placeholder={"1. 돼지고기를 볶는다.\n2. 김치를 넣고 함께 볶는다.\n3. 물을 붓고 끓인다."}
          className="field resize-y leading-[1.6]"
        />
      </FormField>

      <FormField label="참고한 동영상 링크" htmlFor="videoUrl">
        <input
          id="videoUrl"
          name="videoUrl"
          type="url"
          value={videoUrl}
          onChange={(e) => setVideoUrl(e.target.value)}
          placeholder="https://www.youtube.com/watch?v=..."
          className="field"
        />
        <VideoPreview url={videoUrl} />
      </FormField>

      <div className="flex flex-col gap-2">
        <p className="text-[15px] font-bold">대표 이미지</p>
        <div className="overflow-hidden rounded-[var(--radius-field)] border border-[var(--border)]">
          <RecipeThumbnail src={getRecipeImage({ youtubeUrl: videoUrl })} alt="레시피 대표 이미지 미리보기" sizes="640px" />
        </div>
        <p className="text-[13px] leading-[1.4] text-[var(--text-sub)]">
          동영상 링크의 썸네일이 대표 이미지로 사용됩니다. 링크가 없으면 기본 이미지가 표시됩니다.
        </p>
      </div>

      <button type="submit" className="btn btn-primary mt-1 w-full px-6 py-3.5 text-[16px]">
        저장
      </button>
    </form>
  );
}
