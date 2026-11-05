"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteCategory } from "@/app/actions/categories";
import type { Category } from "@/lib/recipes";
import Modal from "./Modal";

type DeleteCategoryModalProps = {
  /** 삭제할 카테고리. null이면 닫힘 */
  category: Category | null;
  onClose: () => void;
};

/** 카테고리 삭제 확인 모달 */
export default function DeleteCategoryModal({ category, onClose }: DeleteCategoryModalProps) {
  return (
    <Modal open={category !== null} onClose={onClose} labelledBy="delete-category-title">
      {category && <ConfirmDelete category={category} onClose={onClose} />}
    </Modal>
  );
}

function ConfirmDelete({ category, onClose }: { category: Category; onClose: () => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteCategory(category.id);
      if (!result.ok) {
        setError(result.error ?? "삭제하지 못했습니다.");
        return;
      }
      onClose();
      // 지금 보고 있던 카테고리를 지웠으면 전체 목록으로 이동
      if (window.location.pathname === `/category/${category.id}`) router.replace("/");
    });
  }

  return (
    <div className="flex flex-col gap-5 p-6">
      <div className="flex flex-col gap-2">
        <h2 id="delete-category-title" className="text-[20px] leading-[1.4] font-bold">
          카테고리 삭제
        </h2>
        <p className="text-[15px]">
          <strong className="font-bold">‘{category.name}’</strong> 카테고리를 삭제할까요?
        </p>
        <p className="text-[13px] leading-[1.4] text-[var(--text-sub)]">삭제한 카테고리는 되돌릴 수 없습니다.</p>
        {error && (
          <p role="alert" className="text-[13px] leading-[1.4] text-[var(--error)]">
            {error}
          </p>
        )}
      </div>

      <div className="flex gap-2">
        {/* 실수 방지: 취소 버튼에 먼저 포커스 */}
        <button type="button" onClick={onClose} autoFocus className="btn btn-secondary flex-1 px-6 py-3 text-[16px]">
          취소
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={pending}
          className="btn btn-danger flex-1 px-6 py-3 text-[16px]"
        >
          {pending ? "삭제 중…" : "삭제"}
        </button>
      </div>
    </div>
  );
}
