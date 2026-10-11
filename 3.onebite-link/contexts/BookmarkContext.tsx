"use client";

import { createContext, useContext, useState } from "react";
import {
  folders as initialFolders,
  links as initialLinks,
  type BookmarkLink,
  type Folder,
} from "@/app/lib/mock-data";

// 폴더/링크 데이터는 브라우저 메모리(React 상태)에만 저장된다.
// 페이지 이동 중에는 유지되고, 새로고침하면 mock-data 초기값으로 돌아간다.

type BookmarkContextValue = {
  folders: Folder[];
  links: BookmarkLink[];
  /** 성공하면 null, 실패하면 에러 메시지를 반환 */
  createFolder: (name: string) => string | null;
  /** 성공하면 null, 실패하면 에러 메시지를 반환 */
  updateFolder: (folderId: string, name: string) => string | null;
  deleteFolder: (folderId: string) => void;
};

const BookmarkContext = createContext<BookmarkContextValue | null>(null);

export function BookmarkProvider({ children }: { children: React.ReactNode }) {
  const [folders, setFolders] = useState(initialFolders);
  const [links, setLinks] = useState(initialLinks);

  const validateName = (name: string, excludeId?: string) => {
    if (!name) return "폴더 이름을 입력해주세요.";
    if (folders.some((f) => f.id !== excludeId && f.name === name)) {
      return "이미 같은 이름의 폴더가 있습니다.";
    }
    return null;
  };

  const createFolder = (rawName: string) => {
    const name = rawName.trim();
    const error = validateName(name);
    if (error) return error;

    setFolders((prev) => [
      ...prev,
      { id: crypto.randomUUID(), name, count: 0 },
    ]);
    return null;
  };

  const updateFolder = (folderId: string, rawName: string) => {
    const name = rawName.trim();
    const error = validateName(name, folderId);
    if (error) return error;

    setFolders((prev) =>
      prev.map((folder) =>
        folder.id === folderId ? { ...folder, name } : folder,
      ),
    );
    return null;
  };

  const deleteFolder = (folderId: string) => {
    setFolders((prev) => prev.filter((folder) => folder.id !== folderId));
    // 삭제된 폴더에 속한 링크도 함께 제거
    setLinks((prev) => prev.filter((link) => link.folderId !== folderId));
  };

  return (
    <BookmarkContext
      value={{ folders, links, createFolder, updateFolder, deleteFolder }}
    >
      {children}
    </BookmarkContext>
  );
}

export function useBookmarks() {
  const context = useContext(BookmarkContext);
  if (!context) {
    throw new Error("useBookmarks는 BookmarkProvider 안에서만 사용할 수 있습니다.");
  }
  return context;
}
