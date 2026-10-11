"use client";

import type { BookmarkLink } from "@/app/lib/mock-data";
import { useBookmarks } from "@/contexts/BookmarkContext";

export default function LinkCard({ link }: { link: BookmarkLink }) {
  const { folders } = useBookmarks();
  const folder = folders.find((folder) => folder.id === link.folderId);

  return (
    <a
      href={`https://${link.url}`}
      target="_blank"
      rel="noopener noreferrer"
      className="card-hover flex flex-col overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)]"
    >
      <div className="flex flex-1 flex-col gap-1 p-4">
        {folder && (
          <span className="mb-1 inline-flex w-fit items-center rounded-sm bg-[var(--hover-bg)] px-2 py-0.5 text-xs font-medium text-[var(--text)]">
            {folder.name}
          </span>
        )}
        <h3 className="line-clamp-1 text-sm font-semibold text-[var(--text)]">
          {link.title}
        </h3>
        <p className="line-clamp-2 text-xs text-[var(--text-sub)]">
          {link.description}
        </p>
        <span className="mt-2 text-xs text-[var(--accent)]">{link.url}</span>
      </div>
    </a>
  );
}
