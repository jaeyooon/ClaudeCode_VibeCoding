"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { Folder } from "@/app/lib/mock-data";
import { useLinks } from "@/contexts/LinkContext";
import { createClient } from "@/utils/supabase/client";

// 폴더 데이터(목록·추가·이름 수정·삭제)는 Supabase folders 테이블을 사용한다.
// 폴더 삭제 시 링크도 함께 지워야 하므로 LinkProvider 안쪽에 둬야 한다.

const supabase = createClient();

type FolderContextValue = {
  folders: Folder[];
  /** 성공하면 null, 실패하면 에러 메시지를 반환 */
  createFolder: (name: string) => Promise<string | null>;
  /** 성공하면 null, 실패하면 에러 메시지를 반환 */
  updateFolder: (folderId: string, name: string) => Promise<string | null>;
  /** 성공하면 null, 실패하면 에러 메시지를 반환 */
  deleteFolder: (folderId: string) => Promise<string | null>;
};

const FolderContext = createContext<FolderContextValue | null>(null);

export function FolderProvider({
  userId,
  children,
}: {
  /** 현재 로그인된 사용자 id. 로그아웃 상태면 null */
  userId: string | null;
  children: React.ReactNode;
}) {
  const [folders, setFolders] = useState<Folder[]>([]);
  const { removeLinksInFolder } = useLinks();

  useEffect(() => {
    if (!userId) return;

    const fetchFolders = async () => {
      // 현재 사용자의 폴더만 불러온다
      const { data, error } = await supabase
        .from("folders")
        .select("id, name")
        .eq("user_id", userId)
        .order("created_at", { ascending: true });
      if (error) {
        console.error("폴더 목록을 불러오지 못했습니다.", error);
        return;
      }
      setFolders(
        data.map((folder) => ({ id: String(folder.id), name: folder.name, count: 0 })),
      );
    };
    fetchFolders();
  }, [userId]);

  const validateName = (name: string, excludeId?: string) => {
    if (!name) return "폴더 이름을 입력해주세요.";
    if (folders.some((f) => f.id !== excludeId && f.name === name)) {
      return "이미 같은 이름의 폴더가 있습니다.";
    }
    return null;
  };

  const createFolder = async (rawName: string) => {
    const name = rawName.trim();
    const error = validateName(name);
    if (error) return error;

    const { data, error: insertError } = await supabase
      .from("folders")
      .insert({ name })
      .select("id, name")
      .single();
    if (insertError) return "폴더를 추가하지 못했습니다. 다시 시도해주세요.";

    setFolders((prev) => [
      ...prev,
      { id: String(data.id), name: data.name, count: 0 },
    ]);
    return null;
  };

  const updateFolder = async (folderId: string, rawName: string) => {
    const name = rawName.trim();
    const error = validateName(name, folderId);
    if (error) return error;

    const { error: updateError } = await supabase
      .from("folders")
      .update({ name })
      .eq("id", Number(folderId));
    if (updateError) return "폴더 이름을 수정하지 못했습니다. 다시 시도해주세요.";

    setFolders((prev) =>
      prev.map((folder) =>
        folder.id === folderId ? { ...folder, name } : folder,
      ),
    );
    return null;
  };

  const deleteFolder = async (folderId: string) => {
    const { error } = await supabase
      .from("folders")
      .delete()
      .eq("id", Number(folderId));
    if (error) return "폴더를 삭제하지 못했습니다. 다시 시도해주세요.";

    setFolders((prev) => prev.filter((folder) => folder.id !== folderId));
    // 삭제된 폴더에 속한 링크도 함께 제거
    removeLinksInFolder(folderId);
    return null;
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
