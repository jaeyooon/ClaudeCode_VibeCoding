import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { Suspense } from "react";
import LoginForm from "@/components/auth/LoginForm";
import OAuthErrorToast from "@/components/auth/OAuthErrorToast";

/**
 * 메인 주소(/)를 공유하면 로그인하지 않은 미리보기 봇은 이 페이지로 이동해 태그를 읽음.
 * 그래서 탭 제목·미리보기 모두 "로그인"이 아닌 앱 이름과 서비스 소개(lib/site.ts의 APP_DESCRIPTION)로 표시
 */
export const metadata: Metadata = pageMetadata({ path: "/login" });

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
