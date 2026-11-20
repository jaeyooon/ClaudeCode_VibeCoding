import type { Metadata } from "next";
import { APP_NAME } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  // 각 페이지는 자기 제목만 적으면 "로그인 | 냠냠 레시피"처럼 앱 이름이 붙음.
  // 제목이 없는 페이지(인덱스 등)는 앱 이름만 표시
  title: { default: APP_NAME, template: `%s | ${APP_NAME}` },
  description: "나만의 요리 레시피 모음",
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
