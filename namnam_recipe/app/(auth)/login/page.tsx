import type { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "@/components/LoginForm";
import OAuthErrorToast from "@/components/OAuthErrorToast";

export const metadata: Metadata = {
  title: "로그인",
};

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
