import ResetPasswordForm from "@/components/ResetPasswordForm";
import { createPageMetadata } from "@/app/lib/metadata";

export const metadata = createPageMetadata({
  title: "비밀번호 재설정",
  description: "새로운 비밀번호를 설정하세요",
  path: "/reset-password",
});

export default function ResetPasswordPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-[var(--background)] px-6 py-10">
      <ResetPasswordForm />
    </main>
  );
}
