import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import NewLinkForm from "@/components/NewLinkForm";
import { createPageMetadata } from "@/app/lib/metadata";

export const metadata = createPageMetadata({
  title: "새 링크 추가",
  description: "저장하고 싶은 링크를 추가하고 폴더에 정리해 보세요",
  path: "/new",
});

export default function NewLinkPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--background)]">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <NewLinkForm />
      </div>
    </div>
  );
}
