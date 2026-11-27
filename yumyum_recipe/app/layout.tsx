import type { Metadata } from "next";
import { pageMetadata, SITE_URL } from "@/lib/metadata";
import { APP_NAME } from "@/lib/site";
import "./globals.css";

/**
 * 모든 페이지의 기본 메타 태그. 각 페이지는 lib/metadata.ts의 pageMetadata로 제목·설명을 덮어씀.
 * 파비콘은 app/favicon.ico 파일을 Next가 자동으로 <link rel="icon">에 연결함 (파일 규칙).
 */
export const metadata: Metadata = {
  ...pageMetadata(),
  // 오픈 그래프 이미지(/thumbnail.png) 같은 상대 경로를 이 주소 기준의 절대 주소로 바꿈
  metadataBase: new URL(SITE_URL),
  // 각 페이지는 자기 제목만 적으면 "로그인 | 냠냠 레시피"처럼 앱 이름이 붙음.
  // 제목이 없는 페이지(인덱스 등)는 앱 이름만 표시
  title: { default: APP_NAME, template: `%s | ${APP_NAME}` },
  applicationName: APP_NAME,
};

/**
 * 모든 페이지 공통 뼈대. 헤더·사이드바는 (main) 그룹 레이아웃에만 있고,
 * 로그인·회원가입((auth) 그룹)에서는 보이지 않음.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-[var(--bg)] text-[var(--text)]">{children}</body>
    </html>
  );
}
