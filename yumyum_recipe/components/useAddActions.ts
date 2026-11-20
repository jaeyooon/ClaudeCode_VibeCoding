"use client";

import { usePathname } from "next/navigation";

/**
 * 지금 페이지에서 모바일 햄버거 메뉴(MobileMenu)에 "+ 카테고리"를 보여 줄지.
 *  - 인덱스(/)와 카테고리 페이지(/category/...)에서만
 * usePathname을 쓰므로 Suspense 안에서 사용할 것 (Sidebar 주석 참고)
 */
export function useAddActions() {
  const pathname = usePathname();
  return {
    showCategory: pathname === "/" || pathname.startsWith("/category/"),
  };
}
