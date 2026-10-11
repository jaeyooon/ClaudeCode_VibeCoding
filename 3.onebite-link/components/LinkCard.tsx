"use client";

import { useState } from "react";
import type { BookmarkLink } from "@/app/lib/mock-data";
import { useFolders } from "@/contexts/FolderContext";
import DeleteLinkButton from "@/components/DeleteLinkButton";
import EditLinkButton from "@/components/EditLinkButton";

export default function LinkCard({ link }: { link: BookmarkLink }) {
  const { folders } = useFolders();
  const folder = folders.find((folder) => folder.id === link.folderId);
  const [isThumbnailBroken, setIsThumbnailBroken] = useState(false);

  // 기존 데이터는 "nextjs.org"처럼 프로토콜 없이, 새 링크는 전체 주소로 저장된다
  const href = /^https?:\/\//i.test(link.url) ? link.url : `https://${link.url}`;
  const displayUrl = href.replace(/^https?:\/\//i, "").replace(/\/$/, "");

  return (
    // 카드 전체가 <a>라 버튼을 안에 넣을 수 없어서, 감싸는 div 위에 수정/삭제 버튼을 겹쳐 배치
    <div className="link-card relative flex flex-col">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="card-hover flex flex-1 flex-col overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)]"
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
      <div className="link-card-actions absolute right-2 top-2 flex items-center gap-1">
        <EditLinkButton link={link} />
        <DeleteLinkButton linkId={link.id} linkTitle={link.title} />
      </div>
    </div>
  );
}
