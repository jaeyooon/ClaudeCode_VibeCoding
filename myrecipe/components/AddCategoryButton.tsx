"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import CategoryModal from "./CategoryModal";

export default function AddCategoryButton() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // 인덱스(/)와 카테고리 페이지(/category/...)에서만 표시
  if (pathname !== "/" && !pathname.startsWith("/category/")) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="btn btn-secondary shrink-0 px-3 py-2 text-[14px] whitespace-nowrap sm:px-4"
      >
        + 카테고리
      </button>
      <CategoryModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
