import ForgotPasswordForm from "@/components/ForgotPasswordForm";
import { createPageMetadata } from "@/app/lib/metadata";

export const metadata = createPageMetadata({
  title: "비밀번호 찾기",
  description: "가입한 이메일로 비밀번호 재설정 링크를 받아보세요",
  path: "/forgot-password",
});

export default async function ForgotPasswordPage({
  searchParams,
}: PageProps<"/forgot-password">) {
  // 리셋 링크 처리에 실패해 돌아온 경우 안내 토스트를 띄운다
  const { error } = await searchParams;

  return (
    <main className="flex flex-1 items-center justify-center bg-[var(--background)] px-6 py-10">
      <ForgotPasswordForm invalidLink={error === "invalid_link"} />
    </main>
  );
}
