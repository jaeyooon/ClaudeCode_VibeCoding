"use client";

import { createContext, useContext, useState } from "react";
import { folders as initialFolders, type Folder } from "@/app/lib/mock-data";
import { useLinks } from "@/contexts/LinkContext";

// 폴더 데이터는 브라우저 메모리(React 상태)에만 저장된다.
// 페이지 이동 중에는 유지되고, 새로고침하면 mock-data 초기값으로 돌아간다.
// 폴더 삭제 시 링크도 함께 지워야 하므로 LinkProvider 안쪽에 둬야 한다.

type FolderContextValue = {
  folders: Folder[];
  /** 성공하면 null, 실패하면 에러 메시지를 반환 */
  createFolder: (name: string) => string | null;
  /** 성공하면 null, 실패하면 에러 메시지를 반환 */
  updateFolder: (folderId: string, name: string) => string | null;
  deleteFolder: (folderId: string) => void;
};

const FolderContext = createContext<FolderContextValue | null>(null);

export function FolderProvider({ children }: { children: React.ReactNode }) {
  const [folders, setFolders] = useState(initialFolders);
  const { removeLinksInFolder } = useLinks();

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
    removeLinksInFolder(folderId);
  };

  return (
    <FolderContext value={{ folders, createFolder, updateFolder, deleteFolder }}>
      {children}
    </FolderContext>
  );
}

export function useFolders() {
  const context = useContext(FolderContext);
  if (!context) {
    throw new Error("useFolders는 FolderProvider 안에서만 사용할 수 있습니다.");
  }
  return context;
}
