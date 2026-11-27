"use client";

import { useActionState, useRef, type FormEvent } from "react";
import { createCategory, updateCategory, type CategoryFormState } from "@/app/actions/categories";
import type { Category } from "@/lib/recipes";
import Modal from "@/components/ui/Modal";

type CategoryModalProps = {
  open: boolean;
  onClose: () => void;
  /** 넘기면 수정 모드, 없으면 추가 모드 */
  category?: Category | null;
};

/** 카테고리 추가·수정 모달 */
export default function CategoryModal({ open, onClose, category }: CategoryModalProps) {
  return (
    <Modal open={open} onClose={onClose} labelledBy="category-modal-title">
      <CategoryForm onClose={onClose} category={category ?? null} />
    </Modal>
  );
}

function CategoryForm({ onClose, category }: { onClose: () => void; category: Category | null }) {
  const isEdit = category !== null;
  // 저장 버튼의 disabled는 다시 그려진 뒤에야 적용되므로, 그 사이의 빠른 연속 클릭·Enter를 따로 막음
  const submitting = useRef(false);
  const [state, formAction, pending] = useActionState(
    async (prev: CategoryFormState, formData: FormData) => {
      try {
        const result = await (isEdit ? updateCategory : createCategory)(prev, formData);
        if (result.ok) onClose();
        return result;
      } finally {
        submitting.current = false;
      }
    },
    { ok: false },
  );

  function preventDoubleSubmit(e: FormEvent<HTMLFormElement>) {
    if (submitting.current) e.preventDefault();
    else submitting.current = true;
  }

  return (
    <form action={formAction} onSubmit={preventDoubleSubmit} className="flex flex-col gap-5 p-6">
      <h2 id="category-modal-title" className="text-[20px] leading-[1.4] font-bold">
        {isEdit ? "카테고리 수정" : "카테고리 추가"}
      </h2>

      {isEdit && <input type="hidden" name="id" value={category.id} />}

      <div className="flex flex-col gap-2">
        <label htmlFor="category-name" className="text-[15px] font-bold">
          카테고리 이름
        </label>
        <input
          id="category-name"
          name="name"
          type="text"
          required
          maxLength={20}
          autoFocus
          // 수정 모드: 기존 이름을 채우고 전체 선택해서 바로 고쳐 쓸 수 있게
          defaultValue={category?.name}
          onFocus={(e) => e.currentTarget.select()}
          placeholder="예) 디저트"
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? "category-name-error" : undefined}
          className="field"
        />
        {state.error && (
          <p id="category-name-error" className="text-[13px] leading-[1.4] text-[var(--error)]">
            {state.error}
          </p>
        )}
      </div>

      <div className="flex gap-2">
        <button type="button" onClick={onClose} className="btn btn-secondary flex-1 px-6 py-3 text-[16px]">
          취소
        </button>
        <button type="submit" disabled={pending} className="btn btn-primary flex-1 px-6 py-3 text-[16px]">
          {pending ? "저장 중…" : "저장"}
        </button>
      </div>
    </form>
  );
}
