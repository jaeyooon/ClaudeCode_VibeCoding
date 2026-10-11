"use client";

import { useBookmarks } from "@/contexts/BookmarkContext";

export default function NewLinkForm() {
  const { folders } = useBookmarks();

  return (
    <section className="flex flex-1 justify-center px-8 py-10">
      <form className="flex w-full max-w-lg flex-col gap-5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-8">
        <h1 className="text-lg font-semibold text-[var(--text)]">
          새 링크 추가
        </h1>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="url"
            className="text-sm font-medium text-[var(--text)]"
          >
            링크
          </label>
          <input
            id="url"
            name="url"
            type="url"
            placeholder="https://example.com"
            className="input-field rounded-md border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] outline-none placeholder:text-[var(--placeholder)]"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="folder"
            className="text-sm font-medium text-[var(--text)]"
          >
            폴더
          </label>
          <select
            id="folder"
            name="folder"
            defaultValue=""
            className="input-field rounded-md border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] outline-none"
          >
            <option value="" disabled>
              폴더를 선택하세요
            </option>
            {folders.map((folder) => (
              <option key={folder.id} value={folder.id}>
                {folder.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="btn-primary mt-2 rounded-md bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white"
        >
          저장
        </button>
      </form>
    </section>
  );
}
