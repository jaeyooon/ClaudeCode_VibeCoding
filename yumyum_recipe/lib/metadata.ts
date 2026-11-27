import type { Metadata } from "next";
import { APP_DESCRIPTION, APP_NAME } from "./site";

/**
 * 페이지별 메타 태그 (서버 전용: 페이지·레이아웃의 metadata, generateMetadata에서 사용).
 */

/**
 * 오픈 그래프 이미지 등 상대 경로를 절대 주소로 바꿀 때 쓰는 사이트 주소 (app/layout.tsx의 metadataBase).
 * 배포 주소는 NEXT_PUBLIC_SITE_URL로 지정. 없으면 Vercel 운영 주소 → 로컬 개발 주소 순으로 사용.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

/** 링크 공유 시 보이는 썸네일 (public/thumbnail.png, 1376x768) */
const OG_IMAGE = { url: "/thumbnail.png", width: 1376, height: 768, type: "image/png", alt: APP_NAME };

type PageMetadataOptions = {
  /** 페이지 제목. 탭 제목은 "제목 | 냠냠 레시피"(app/layout.tsx의 title.template). 없으면 앱 이름만 */
  title?: string;
  description?: string;
  /** 페이지 주소 (og:url). 예) "/login" */
  path?: string;
};

/**
 * 제목·설명 + 오픈 그래프·트위터 카드.
 * Next는 메타데이터를 얕게 병합해, 페이지가 openGraph를 정하면 레이아웃의 openGraph(썸네일 포함)가 통째로 바뀜.
 * 그래서 페이지마다 이 함수로 썸네일까지 함께 넣음.
 * og:title에는 title.template이 적용되지 않으므로 앱 이름을 직접 붙임.
 */
export function pageMetadata({ title, description = APP_DESCRIPTION, path }: PageMetadataOptions = {}): Metadata {
  const fullTitle = title ? `${title} | ${APP_NAME}` : APP_NAME;
  return {
    ...(title && { title }),
    description,
    openGraph: {
      type: "website",
      locale: "ko_KR",
      siteName: APP_NAME,
      title: fullTitle,
      description,
      ...(path && { url: path }),
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [OG_IMAGE],
    },
  };
}
