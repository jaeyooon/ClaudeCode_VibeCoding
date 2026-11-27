"use client";

import { useState } from "react";
import { deleteRecipe } from "@/app/actions/recipes";
import ConfirmDeleteModal from "@/components/ui/ConfirmDeleteModal";
import { TrashIcon } from "@/components/ui/icons";

/**
 * 레시피 카드 우측 상단의 삭제(휴지통) 버튼.
 * 평소엔 숨기고 카드에 마우스를 올리면 표시 (globals.css의 .card-action 참고).
 * 삭제하면 서버 액션이 캐시를 갱신해 목록에서 바로 사라짐.
 */
export default function DeleteRecipeButton({ recipeId, recipeName }: { recipeId: number; recipeName: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`${recipeName} 레시피 삭제`}
        title="삭제"
        aria-haspopup="dialog"
        className="card-action absolute top-3 right-3 z-[1] flex h-9 w-9 items-center justify-center rounded-full"
      >
        <TrashIcon />
      </button>
      <ConfirmDeleteModal
        open={open}
        onClose={() => setOpen(false)}
        title="레시피 삭제"
        message={
          <>
            <strong className="font-bold">‘{recipeName}’</strong> 레시피를 삭제할까요?
          </>
        }
        onConfirm={() => deleteRecipe(recipeId)}
      />
    </>
  );
}
