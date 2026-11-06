"use client";

import { useState, useTransition, type ReactNode } from "react";
import Modal from "./Modal";

export type DeleteResult = { ok: boolean; error?: string };

type ConfirmDeleteModalProps = {
  open: boolean;
  onClose: () => void;
  /** 예) "카테고리 삭제" */
  title: string;
  /** 예) ‘한식’ 카테고리를 삭제할까요? */
  message: ReactNode;
  /** 실제 삭제. 실패하면 { ok: false, error } 반환 → 모달에 오류 표시 */
  onConfirm: () => Promise<DeleteResult>;
  /** 삭제에 성공한 뒤 할 일 (모달은 자동으로 닫힘) */
  onDeleted?: () => void;
};

/** 삭제 전에 한 번 더 확인하는 공통 모달 (카테고리·레시피 삭제에서 사용) */
export default function ConfirmDeleteModal({ open, onClose, ...props }: ConfirmDeleteModalProps) {
  return (
    <Modal open={open} onClose={onClose} labelledBy="confirm-delete-title">
      <ConfirmDelete onClose={onClose} {...props} />
    </Modal>
  );
}

function ConfirmDelete({ onClose, title, message, onConfirm, onDeleted }: Omit<ConfirmDeleteModalProps, "open">) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleDelete() {
    startTransition(async () => {
      const result = await onConfirm();
      if (!result.ok) {
        setError(result.error ?? "삭제하지 못했습니다.");
        return;
      }
      onClose();
      onDeleted?.();
    });
  }

  return (
    <div className="flex flex-col gap-5 p-6">
      <div className="flex flex-col gap-2">
        <h2 id="confirm-delete-title" className="text-[20px] leading-[1.4] font-bold">
          {title}
        </h2>
        <p className="text-[15px]">{message}</p>
        <p className="text-[13px] leading-[1.4] text-[var(--text-sub)]">삭제하면 되돌릴 수 없습니다.</p>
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
