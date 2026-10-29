import SignupForm from "@/components/SignupForm";
import { createPageMetadata } from "@/app/lib/metadata";

export const metadata = createPageMetadata({
  title: "회원가입",
  description: "한입 링크에 가입하고 북마크를 폴더별로 정리해 보세요",
  path: "/signup",
});

export default function SignupPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-[var(--background)] px-6 py-10">
      <SignupForm />
    </main>
  );
}
