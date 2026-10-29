import type { Metadata } from "next";

export const SITE_NAME = "한입 링크";
export const SITE_DESCRIPTION = "북마크를 폴더별로 정리하는 링크 관리 서비스";

const THUMBNAIL = {
  url: "/thumbnail.png",
  width: 2400,
  height: 1260,
  alt: SITE_NAME,
};

// openGraph/twitter 필드는 상위 세그먼트와 병합되지 않고 통째로 덮어써지므로,
// 페이지별 제목·설명을 넣을 때도 썸네일 등 공통 값을 함께 채워준다
export const createPageMetadata = ({
  title,
  description = SITE_DESCRIPTION,
  path,
}: {
  title?: string;
  description?: string;
  path: string;
}): Metadata => {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME;

  return {
    ...(title && { title }),
    description,
    openGraph: {
      type: "website",
      locale: "ko_KR",
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      url: path,
      images: [THUMBNAIL],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [THUMBNAIL.url],
    },
  };
};
