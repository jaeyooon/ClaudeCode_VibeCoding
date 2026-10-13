"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { BookmarkLink } from "@/app/lib/mock-data";
import { useFolders } from "@/contexts/FolderContext";
import { useLinks } from "@/contexts/LinkContext";
import PencilIcon from "@/components/PencilIcon";

export default function EditLinkButton({ link }: { link: BookmarkLink }) {
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={`${link.title} 링크 수정`}
        title="링크 수정"
        className="link-edit-btn flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--text-sub)]"
      >
        <PencilIcon />
      </button>
      {isOpen && <EditLinkModal link={link} onClose={close} />}
    </>
  );
}

function EditLinkModal({
  link,
  onClose,
}: {
  link: BookmarkLink;
  onClose: () => void;
}) {
  const { folders } = useFolders();
  const { updateLink } = useLinks();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const folderId = String(formData.get("folderId") ?? "");
    const title = String(formData.get("title") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();

    if (!folders.some((folder) => folder.id === folderId)) {
      return setError("폴더를 선택해주세요.");
    }
    if (!title) return setError("제목을 입력해주세요.");

    const result = await updateLink(link.id, { folderId, title, description });
    if (result) return setError(result);
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-link-title"
        onClick={(event) => event.stopPropagation()}
        className="flex w-full max-w-md flex-col gap-5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6"
      >
        <h2
          id="edit-link-title"
          className="text-lg font-semibold text-[var(--text)]"
        >
          링크 수정
        </h2>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="edit-link-folder"
            className="text-sm font-medium text-[var(--text)]"
          >
            폴더
          </label>
          <select
            id="edit-link-folder"
            name="folderId"
            defaultValue={link.folderId}
            className="input-field rounded-md border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] outline-none"
          >
            {folders.map((folder) => (
              <option key={folder.id} value={folder.id}>
                {folder.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="edit-link-title-input"
            className="text-sm font-medium text-[var(--text)]"
          >
            제목
          </label>
          <input
            id="edit-link-title-input"
            name="title"
            type="text"
            defaultValue={link.title}
            autoFocus
            required
            maxLength={100}
            className="input-field rounded-md border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] outline-none placeholder:text-[var(--placeholder)]"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="edit-link-description"
            className="text-sm font-medium text-[var(--text)]"
          >
            설명
          </label>
          <textarea
            id="edit-link-description"
            name="description"
            defaultValue={link.description}
            rows={3}
            maxLength={300}
            placeholder="링크에 대한 설명을 입력하세요"
            className="input-field resize-none rounded-md border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] outline-none placeholder:text-[var(--placeholder)]"
          />
        </div>

        {error && (
          <p role="alert" className="text-sm text-[var(--error)]">
            {error}
          </p>
        )}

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
            className="btn-primary rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white"
          >
            저장
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
}
