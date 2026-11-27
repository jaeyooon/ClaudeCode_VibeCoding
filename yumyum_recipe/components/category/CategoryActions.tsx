"use client";

import { useState } from "react";
import type { Category } from "@/lib/recipes";
import CategoryModal from "./CategoryModal";
import DeleteCategoryModal from "./DeleteCategoryModal";
import { PencilIcon, TrashIcon } from "@/components/ui/icons";

/**
 * 모바일(768px 미만) 카테고리 페이지 제목 오른쪽의 수정·삭제 버튼.
 * 데스크톱에서는 숨기고, 왼쪽 세로 사이드바에서 마우스를 올려 수정·삭제함.
 * 삭제하면 DeleteCategoryModal이 인덱스 페이지로 이동시킴.
 */
export default function CategoryActions({ category }: { category: Category }) {
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  return (
    <div className="flex shrink-0 items-center gap-1 md:hidden">
      <button
        type="button"
        onClick={() => setEditing(true)}
        aria-label={`${category.name} 카테고리 수정`}
        title="수정"
        aria-haspopup="dialog"
        className="icon-action"
      >
        <PencilIcon />
      </button>
      <button
        type="button"
        onClick={() => setDeleting(true)}
        aria-label={`${category.name} 카테고리 삭제`}
        title="삭제"
        aria-haspopup="dialog"
        className="icon-action icon-action-danger"
      >
        <TrashIcon />
      </button>

      <CategoryModal open={editing} category={category} onClose={() => setEditing(false)} />
      <DeleteCategoryModal category={deleting ? category : null} onClose={() => setDeleting(false)} />
    </div>
  );
}
