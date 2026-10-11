"use server";

import { revalidatePath } from "next/cache";
import { folders } from "@/app/lib/mock-data";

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
