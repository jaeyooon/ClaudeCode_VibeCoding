"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useFolders } from "@/contexts/FolderContext";

export default function NewFolderButton() {
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="btn-secondary flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--text)]"
      >
        <span aria-hidden>+</span>새 폴더
      </button>
      {isOpen && <NewFolderModal onClose={close} />}
    </>
  );
}

function NewFolderModal({ onClose }: { onClose: () => void }) {
  const { createFolder } = useFolders();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // 상태 반영 전에 연속으로 들어오는 제출까지 막기 위한 즉시 잠금
  const submittingRef = useRef(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const result = await createFolder(String(formData.get("name") ?? ""));
    if (result) {
      setError(result);
      submittingRef.current = false;
      setIsSubmitting(false);
    } else {
      onClose();
    }
  };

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
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-folder-title"
        onClick={(event) => event.stopPropagation()}
        className="flex w-full max-w-sm flex-col gap-5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6"
      >
        <h2
          id="new-folder-title"
          className="text-lg font-semibold text-[var(--text)]"
        >
          새 폴더 만들기
        </h2>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="folder-name"
            className="text-sm font-medium text-[var(--text)]"
          >
            폴더 이름
          </label>
          <input
            id="folder-name"
            name="name"
            type="text"
            autoFocus
            required
            maxLength={30}
            placeholder="예: 읽을거리"
            aria-invalid={error ? true : undefined}
            className={`input-field rounded-md border px-3 py-2 text-sm text-[var(--text)] outline-none placeholder:text-[var(--placeholder)] ${
              error ? "border-[var(--error)]" : "border-[var(--border)]"
            }`}
          />
          {error && (
            <p className="text-xs text-[var(--error)]">{error}</p>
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
            disabled={isSubmitting}
            className="btn-primary rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "저장 중..." : "저장"}
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
}
