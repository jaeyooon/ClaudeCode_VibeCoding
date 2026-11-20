"use client";

import { usePathname } from "next/navigation";

/**
 * 지금 페이지에서 헤더에 "+ 카테고리", "+ 레시피"를 보여 줄지 (데스크톱 + 메뉴, 모바일·태블릿 햄버거 메뉴 공통).
 *  - "+ 카테고리": 인덱스(/)와 카테고리 페이지(/category/...)에서만
 *  - "+ 레시피": 등록 페이지(/new)와 레시피 상세 페이지(/recipes/...)에서는 숨김
 * usePathname을 쓰므로 Suspense 안에서 사용할 것 (Sidebar 주석 참고)
 */
export function useAddActions() {
  const pathname = usePathname();
  return {
    showCategory: pathname === "/" || pathname.startsWith("/category/"),
    showRecipe: pathname !== "/new" && !pathname.startsWith("/recipes/"),
  };
}
