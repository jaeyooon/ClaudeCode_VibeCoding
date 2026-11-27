"use client";

import { useRouter } from "next/navigation";
import { deleteCategory } from "@/app/actions/categories";
import type { Category } from "@/lib/recipes";
import ConfirmDeleteModal from "@/components/ui/ConfirmDeleteModal";

type DeleteCategoryModalProps = {
  /** 삭제할 카테고리. null이면 닫힘 */
  category: Category | null;
  onClose: () => void;
};

/** 카테고리 삭제 확인 모달 */
export default function DeleteCategoryModal({ category, onClose }: DeleteCategoryModalProps) {
  const router = useRouter();

  return (
    <ConfirmDeleteModal
      open={category !== null}
      onClose={onClose}
      title="카테고리 삭제"
      message={
        <>
          <strong className="font-bold">‘{category?.name}’</strong> 카테고리를 삭제할까요?
        </>
      }
      onConfirm={() => deleteCategory(category!.id)}
      onDeleted={() => {
        // 지금 보고 있던 카테고리를 지웠으면 전체 목록으로 이동
        if (window.location.pathname === `/category/${category!.id}`) router.replace("/");
      }}
    />
  );
}
