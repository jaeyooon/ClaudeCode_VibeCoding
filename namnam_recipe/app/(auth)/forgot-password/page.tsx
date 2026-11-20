import { Suspense } from "react";
import type { Metadata } from "next";
import ForgotPasswordForm from "@/components/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "비밀번호 찾기 | My Recipe",
};

export default function ForgotPasswordPage() {
  // useSearchParams(?expired=1)를 쓰므로 Suspense로 감쌈 (Cache Components)
  return (
    <Suspense fallback={null}>
      <ForgotPasswordForm />
    </Suspense>
  );
}
