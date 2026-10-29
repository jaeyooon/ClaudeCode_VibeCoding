"use client";

import Link from "next/link";
import { useFolders } from "@/contexts/FolderContext";
import DeleteFolderButton from "@/components/DeleteFolderButton";
import EditFolderButton from "@/components/EditFolderButton";
import LogoutButton from "@/components/LogoutButton";

export default function Sidebar({
  activeFolderId,
}: {
  activeFolderId?: string;
}) {
  const { folders } = useFolders();

  return (
    // 헤더(h-12) 아래 화면 높이에 고정해 로그아웃 버튼이 항상 사이드바 최하단에 보이게 한다
    <aside className="sticky top-12 flex h-[calc(100vh-3rem)] w-56 shrink-0 flex-col border-r border-[var(--border)] bg-[var(--background)] px-3 py-6">
      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto">
        <Link
          href="/"
          aria-current={activeFolderId ? undefined : "true"}
          className={
            activeFolderId
              ? "nav-item rounded-md px-3 py-2 text-left text-sm text-[var(--text)]"
              : "rounded-md bg-[var(--hover-bg)] px-3 py-2 text-left text-sm font-medium text-[var(--accent)]"
          }
        >
          전체
        </Link>

        <div className="flex flex-col gap-0.5">
          {folders.map((folder) => {
            const isActive = folder.id === activeFolderId;
            return (
              <div key={folder.id} className="folder-item relative">
                <Link
                  href={`/folder/${folder.id}`}
                  aria-current={isActive ? "true" : undefined}
                  className={
                    isActive
                      ? "block truncate rounded-md bg-[var(--hover-bg)] py-2 pl-3 pr-16 text-left text-sm font-medium text-[var(--accent)]"
                      : "nav-item block truncate rounded-md py-2 pl-3 pr-16 text-left text-sm text-[var(--text)]"
                  }
                >
                  {folder.name}
                </Link>
                <div className="folder-actions absolute right-1.5 top-1/2 flex -translate-y-1/2 items-center gap-0.5">
                  <EditFolderButton
                    folderId={folder.id}
                    folderName={folder.name}
                  />
                  <DeleteFolderButton
                    folderId={folder.id}
                    folderName={folder.name}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </nav>

      <div className="mt-4 border-t border-[var(--border)] pt-4">
        <LogoutButton />
        <Link
          href="/privacy"
          className="text-link mt-1 block px-3 py-1 text-xs text-[var(--text-sub)]"
        >
          개인정보 처리방침
        </Link>
      </div>
    </aside>
  );
}
