"use client";

import { useActionState, useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { updateFolder, type UpdateFolderState } from "@/app/lib/actions";

const initialState: UpdateFolderState = { ok: false };

export default function EditFolderButton({
  folderId,
  folderName,
}: {
  folderId: string;
  folderName: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={`${folderName} 폴더 이름 수정`}
        title="폴더 이름 수정"
        className="folder-edit-btn flex h-6 w-6 items-center justify-center rounded text-[var(--text-sub)]"
      >
        <PencilIcon />
      </button>
      {isOpen && (
        <EditFolderModal
          folderId={folderId}
          folderName={folderName}
          onClose={close}
        />
      )}
    </>
  );
}

function EditFolderModal({
  folderId,
  folderName,
  onClose,
}: {
  folderId: string;
  folderName: string;
  onClose: () => void;
}) {
  const [state, formAction, isPending] = useActionState(
    updateFolder,
    initialState,
  );

  useEffect(() => {
    if (state.ok) onClose();
  }, [state, onClose]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4"
      onClick={onClose}
    >
      <form
        action={formAction}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-folder-title"
        onClick={(event) => event.stopPropagation()}
        className="flex w-full max-w-sm flex-col gap-5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6"
      >
        <h2
          id="edit-folder-title"
          className="text-lg font-semibold text-[var(--text)]"
        >
          폴더 이름 수정
        </h2>

        <input type="hidden" name="folderId" value={folderId} />

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="edit-folder-name"
            className="text-sm font-medium text-[var(--text)]"
          >
            폴더 이름
          </label>
          <input
            id="edit-folder-name"
            name="name"
            type="text"
            defaultValue={folderName}
            autoFocus
            onFocus={(event) => event.currentTarget.select()}
            required
            maxLength={30}
            aria-invalid={state.error ? true : undefined}
            className={`input-field rounded-md border px-3 py-2 text-sm text-[var(--text)] outline-none placeholder:text-[var(--placeholder)] ${
              state.error ? "border-[var(--error)]" : "border-[var(--border)]"
            }`}
          />
          {state.error && (
            <p className="text-xs text-[var(--error)]">{state.error}</p>
          )}
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary rounded-md border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--text)]"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="btn-primary rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            저장
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
}

function PencilIcon() {
  return (
    <svg
      aria-hidden
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17 3a2.85 2.85 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
      <path d="m15 5 4 4" />
    </svg>
  );
}
