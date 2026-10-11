"use client";

import { useState } from "react";
import type { BookmarkLink } from "@/app/lib/mock-data";
import { useFolders } from "@/contexts/FolderContext";

export default function LinkCard({ link }: { link: BookmarkLink }) {
  const { folders } = useFolders();
  const folder = folders.find((folder) => folder.id === link.folderId);
  const [isThumbnailBroken, setIsThumbnailBroken] = useState(false);

  // 기존 데이터는 "nextjs.org"처럼 프로토콜 없이, 새 링크는 전체 주소로 저장된다
  const href = /^https?:\/\//i.test(link.url) ? link.url : `https://${link.url}`;
  const displayUrl = href.replace(/^https?:\/\//i, "").replace(/\/$/, "");

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="card-hover flex flex-col overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)]"
    >
      {link.thumbnail && !isThumbnailBroken && (
        // 임의의 외부 도메인 이미지라 next/image 대신 img 사용
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={link.thumbnail}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setIsThumbnailBroken(true)}
          className="aspect-[1.91/1] w-full border-b border-[var(--border)] bg-[var(--hover-bg)] object-cover"
        />
      )}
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
        <span className="mt-2 truncate text-xs text-[var(--accent)]">
          {displayUrl}
        </span>
      </div>
    </a>
  );
}
