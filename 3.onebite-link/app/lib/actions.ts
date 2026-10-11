"use server";

import { revalidatePath } from "next/cache";
import { folders, links } from "@/app/lib/mock-data";

export type CreateFolderState = {
  ok: boolean;
  error?: string;
};

export async function createFolder(
  _prevState: CreateFolderState,
  formData: FormData,
): Promise<CreateFolderState> {
  const name = String(formData.get("name") ?? "").trim();

  if (!name) {
    return { ok: false, error: "폴더 이름을 입력해주세요." };
  }
  if (folders.some((folder) => folder.name === name)) {
    return { ok: false, error: "이미 같은 이름의 폴더가 있습니다." };
  }

  folders.push({ id: crypto.randomUUID(), name, count: 0 });

  revalidatePath("/", "layout");
  return { ok: true };
}

export type UpdateFolderState = {
  ok: boolean;
  error?: string;
};

export async function updateFolder(
  _prevState: UpdateFolderState,
  formData: FormData,
): Promise<UpdateFolderState> {
  const folderId = String(formData.get("folderId") ?? "");
  const name = String(formData.get("name") ?? "").trim();

  const folder = folders.find((folder) => folder.id === folderId);
  if (!folder) {
    return { ok: false, error: "존재하지 않는 폴더입니다." };
  }
  if (!name) {
    return { ok: false, error: "폴더 이름을 입력해주세요." };
  }
  if (folders.some((other) => other.id !== folderId && other.name === name)) {
    return { ok: false, error: "이미 같은 이름의 폴더가 있습니다." };
  }

  folder.name = name;

  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteFolder(folderId: string): Promise<void> {
  const folderIndex = folders.findIndex((folder) => folder.id === folderId);
  if (folderIndex === -1) return;

  folders.splice(folderIndex, 1);

  // 삭제된 폴더에 속한 링크도 함께 제거
  for (let i = links.length - 1; i >= 0; i--) {
    if (links[i].folderId === folderId) links.splice(i, 1);
  }

  revalidatePath("/", "layout");
}
