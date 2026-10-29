import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import LinkGrid from "@/components/LinkGrid";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { createPageMetadata } from "@/app/lib/metadata";

export async function generateMetadata({
  params,
}: PageProps<"/folder/[folderId]">) {
  const { folderId } = await params;

  // RLS로 본인 폴더만 조회되므로, 남의 폴더이거나 없는 폴더면 기본 제목을 쓴다
  const supabase = createClient(await cookies());
  const { data: folder } = await supabase
    .from("folders")
    .select("name")
    .eq("id", folderId)
    .maybeSingle();

  return createPageMetadata({
    title: folder?.name ?? "폴더",
    description: folder
      ? `'${folder.name}' 폴더에 저장한 링크 모음`
      : undefined,
    path: `/folder/${folderId}`,
  });
}

export default async function FolderPage({
  params,
}: PageProps<"/folder/[folderId]">) {
  const { folderId } = await params;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--background)]">
      <Header />
      <div className="flex flex-1">
        <Sidebar activeFolderId={folderId} />
        <LinkGrid folderId={folderId} />
      </div>
    </div>
  );
}
