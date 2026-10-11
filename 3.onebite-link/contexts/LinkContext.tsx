"use client";

import { createContext, useContext, useState } from "react";
import { links as initialLinks, type BookmarkLink } from "@/app/lib/mock-data";

// 링크 데이터는 브라우저 메모리(React 상태)에만 저장된다.
// 페이지 이동 중에는 유지되고, 새로고침하면 mock-data 초기값으로 돌아간다.

type LinkContextValue = {
  links: BookmarkLink[];
  addLink: (link: Omit<BookmarkLink, "id">) => void;
  updateLink: (
    linkId: string,
    changes: Pick<BookmarkLink, "folderId" | "title" | "description">,
  ) => void;
  deleteLink: (linkId: string) => void;
  /** 특정 폴더에 속한 링크를 모두 제거 (폴더 삭제 시 사용) */
  removeLinksInFolder: (folderId: string) => void;
};

const LinkContext = createContext<LinkContextValue | null>(null);

export function LinkProvider({ children }: { children: React.ReactNode }) {
  const [links, setLinks] = useState(initialLinks);

  const addLink = (link: Omit<BookmarkLink, "id">) => {
    // 새 링크가 목록 맨 앞에 보이도록 앞쪽에 추가
    setLinks((prev) => [{ ...link, id: crypto.randomUUID() }, ...prev]);
  };

  const updateLink = (
    linkId: string,
    changes: Pick<BookmarkLink, "folderId" | "title" | "description">,
  ) => {
    setLinks((prev) =>
      prev.map((link) => (link.id === linkId ? { ...link, ...changes } : link)),
    );
  };

  const deleteLink = (linkId: string) => {
    setLinks((prev) => prev.filter((link) => link.id !== linkId));
  };

  const removeLinksInFolder = (folderId: string) => {
    setLinks((prev) => prev.filter((link) => link.folderId !== folderId));
  };

  return (
    <LinkContext
      value={{ links, addLink, updateLink, deleteLink, removeLinksInFolder }}
    >
      {children}
    </LinkContext>
  );
}

export function useLinks() {
  const context = useContext(LinkContext);
  if (!context) {
    throw new Error("useLinks는 LinkProvider 안에서만 사용할 수 있습니다.");
  }
  return context;
}
