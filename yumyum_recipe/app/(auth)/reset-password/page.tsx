import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = pageMetadata({
  title: "비밀번호 재설정",
  description: "새 비밀번호를 설정하세요.",
  path: "/reset-password",
});

export default function ResetPasswordPage() {
  return <ResetPasswordForm />;
}
