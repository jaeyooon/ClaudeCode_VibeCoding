"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AddRecipeButton() {
  const pathname = usePathname();

  // 등록 페이지(/new)와 레시피 상세 페이지(/recipes/...)에서는 버튼을 숨김
  if (pathname === "/new" || pathname.startsWith("/recipes/")) return null;

  return (
    <Link href="/new" className="btn btn-primary shrink-0 px-3 py-2 text-[14px] whitespace-nowrap sm:px-4">
      + 레시피
    </Link>
  );
}
