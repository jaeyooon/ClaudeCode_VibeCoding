import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "My Recipe",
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
