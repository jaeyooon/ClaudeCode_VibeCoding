"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { BookmarkLink } from "@/app/lib/mock-data";
import { createClient } from "@/utils/supabase/client";

// 링크 데이터(목록·추가·수정·삭제)는 Supabase links 테이블을 사용한다.

const supabase = createClient();

const LINK_COLUMNS = "id, url, title, description, thumbnail_url, folder_id";

type LinkRow = {
  id: number;
  url: string;
  title: string | null;
  description: string | null;
  thumbnail_url: string | null;
  folder_id: number | null;
};

const toBookmarkLink = (row: LinkRow): BookmarkLink => ({
  id: String(row.id),
  url: row.url,
  title: row.title ?? "",
  description: row.description ?? "",
  thumbnail: row.thumbnail_url ?? undefined,
  folderId: row.folder_id === null ? "" : String(row.folder_id),
});

type LinkContextValue = {
  links: BookmarkLink[];
  /** 성공하면 null, 실패하면 에러 메시지를 반환 */
  addLink: (link: Omit<BookmarkLink, "id">) => Promise<string | null>;
  /** 성공하면 null, 실패하면 에러 메시지를 반환 */
  updateLink: (
    linkId: string,
    changes: Pick<BookmarkLink, "folderId" | "title" | "description">,
  ) => Promise<string | null>;
  /** 성공하면 null, 실패하면 에러 메시지를 반환 */
  deleteLink: (linkId: string) => Promise<string | null>;
  /** 특정 폴더에 속한 링크를 모두 제거 (폴더 삭제 시 사용) */
  removeLinksInFolder: (folderId: string) => void;
};

const LinkContext = createContext<LinkContextValue | null>(null);

export function LinkProvider({
  userId,
  children,
}: {
  /** 현재 로그인된 사용자 id. 로그아웃 상태면 null */
  userId: string | null;
  children: React.ReactNode;
}) {
  const [links, setLinks] = useState<BookmarkLink[]>([]);

  useEffect(() => {
    if (!userId) return;

    const fetchLinks = async () => {
      // 현재 사용자의 링크만, 최근에 추가한 링크가 맨 앞에 보이도록 최신순으로 불러온다
      const { data, error } = await supabase
        .from("links")
        .select(LINK_COLUMNS)
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (error) {
        console.error("링크 목록을 불러오지 못했습니다.", error);
        return;
      }
      setLinks((data as LinkRow[]).map(toBookmarkLink));
    };
    fetchLinks();
  }, [userId]);

  const addLink = async (link: Omit<BookmarkLink, "id">) => {
    const { data, error } = await supabase
      .from("links")
      .insert({
        url: link.url,
        title: link.title,
        description: link.description,
        thumbnail_url: link.thumbnail ?? null,
        folder_id: Number(link.folderId),
      })
      .select(LINK_COLUMNS)
      .single();
    if (error) return "링크를 저장하지 못했습니다. 다시 시도해주세요.";

    // 새 링크가 목록 맨 앞에 보이도록 앞쪽에 추가
    setLinks((prev) => [toBookmarkLink(data as LinkRow), ...prev]);
    return null;
  };

  const updateLink = async (
    linkId: string,
    changes: Pick<BookmarkLink, "folderId" | "title" | "description">,
  ) => {
    const { data, error } = await supabase
      .from("links")
      .update({
        folder_id: Number(changes.folderId),
        title: changes.title,
        description: changes.description,
      })
      .eq("id", Number(linkId))
      .select(LINK_COLUMNS)
      .single();
    if (error) return "링크를 수정하지 못했습니다. 다시 시도해주세요.";

    const updated = toBookmarkLink(data as LinkRow);
    setLinks((prev) =>
      prev.map((link) => (link.id === linkId ? updated : link)),
    );
    return null;
  };

  const deleteLink = async (linkId: string) => {
    const { error } = await supabase
      .from("links")
      .delete()
      .eq("id", Number(linkId));
    if (error) return "링크를 삭제하지 못했습니다. 다시 시도해주세요.";

    setLinks((prev) => prev.filter((link) => link.id !== linkId));
    return null;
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
