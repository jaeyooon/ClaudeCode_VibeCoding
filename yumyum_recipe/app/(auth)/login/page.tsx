import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { Suspense } from "react";
import LoginForm from "@/components/auth/LoginForm";
import OAuthErrorToast from "@/components/auth/OAuthErrorToast";

export const metadata: Metadata = pageMetadata({
  title: "로그인",
  description: "냠냠 레시피에 로그인하고 저장해 둔 나만의 레시피를 확인하세요.",
  path: "/login",
});

export default function LoginPage() {
  return (
    <>
      {/* 주소의 ?error 를 읽는 부분만 Suspense로 분리해 나머지는 정적 페이지로 유지 */}
      <Suspense fallback={null}>
        <OAuthErrorToast />
      </Suspense>
      <LoginForm />
    </>
  );
}
