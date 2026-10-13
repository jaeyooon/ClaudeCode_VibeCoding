"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useLinks } from "@/contexts/LinkContext";
import TrashIcon from "@/components/TrashIcon";

export default function DeleteLinkButton({
  linkId,
  linkTitle,
}: {
  linkId: string;
  linkTitle: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={`${linkTitle} 링크 삭제`}
        title="링크 삭제"
        className="link-delete-btn flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--text-sub)]"
      >
        <TrashIcon />
      </button>
      {isOpen && (
        <DeleteLinkModal linkId={linkId} linkTitle={linkTitle} onClose={close} />
      )}
    </>
  );
}

function DeleteLinkModal({
  linkId,
  linkTitle,
  onClose,
}: {
  linkId: string;
  linkTitle: string;
  onClose: () => void;
}) {
  const { deleteLink } = useLinks();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    const result = await deleteLink(linkId);
    if (result) return setError(result);
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4"
      onClick={onClose}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-link-title"
        aria-describedby="delete-link-desc"
        onClick={(event) => event.stopPropagation()}
        className="flex w-full max-w-sm flex-col gap-5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6"
      >
        <div className="flex flex-col gap-2">
          <h2
            id="delete-link-title"
            className="text-lg font-semibold text-[var(--text)]"
          >
            링크를 삭제할까요?
          </h2>
          <p id="delete-link-desc" className="text-sm text-[var(--text-sub)]">
            <span className="font-medium text-[var(--text)]">{linkTitle}</span>{" "}
            링크가 삭제되며, 되돌릴 수 없습니다.
          </p>
          {error && <p className="text-xs text-[var(--error)]">{error}</p>}
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            autoFocus
            className="btn-secondary rounded-md border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--text)]"
          >
            취소
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="btn-danger rounded-md bg-[var(--error)] px-4 py-2 text-sm font-medium text-white"
          >
            삭제
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
