"use client";

import Image from "next/image";
import { useState } from "react";
import { DEFAULT_RECIPE_IMAGE } from "@/lib/recipes";

type RecipeThumbnailProps = {
  src: string;
  alt: string;
  sizes?: string;
};

/** 레시피 대표 이미지 (16:9). 불러오기에 실패하면 기본 이미지로 대체 */
export default function RecipeThumbnail({ src, alt, sizes = "100vw" }: RecipeThumbnailProps) {
  // 실패한 주소를 기억해 두고, src가 바뀌면 자연스럽게 다시 시도
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const current = failedSrc === src ? DEFAULT_RECIPE_IMAGE : src;

  return (
    <div className="relative aspect-video w-full overflow-hidden bg-[var(--hover-bg)]">
      <Image
        key={current}
        src={current}
        alt={alt}
        fill
        sizes={sizes}
        className="object-cover"
        onError={() => setFailedSrc(src)}
      />
    </div>
  );
}
