"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AddRecipeButton() {
  // 등록 페이지(/new)에서는 버튼을 숨김
  if (usePathname() === "/new") return null;

  return (
    <Link href="/new" className="btn btn-primary px-4 py-2 text-[14px]">
      + 레시피
    </Link>
  );
}
