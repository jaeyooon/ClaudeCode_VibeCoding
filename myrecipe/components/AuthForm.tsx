"use client";

import type { FormEvent, ReactNode } from "react";
import Link from "next/link";
import Logo from "./Logo";

type AuthFormProps = {
  submitLabel: string;
  /** 버튼 아래 링크 앞의 문구와 링크 */
  footerText: string;
  footerLinkLabel: string;
  footerHref: string;
  /** 이메일·비밀번호 입력칸들 */
  children: ReactNode;
};

/**
 * 로그인·회원가입 공통 카드 (UI만).
 * 아직 로그인·회원가입 기능이 없으므로 제출을 막아 둠.
 * 막지 않으면 브라우저 기본 동작(GET)으로 비밀번호가 주소창에 노출됨.
 */
export default function AuthForm({
  submitLabel,
  footerText,
  footerLinkLabel,
  footerHref,
  children,
}: AuthFormProps) {
  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
  }

  return (
    <div className="card flex flex-col gap-7 p-7">
      <div className="flex justify-center">
        <Logo large />
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {children}
        <button type="submit" className="btn btn-primary mt-1 w-full px-6 py-3.5 text-[16px]">
          {submitLabel}
        </button>
      </form>

      <p className="text-center text-[13px] leading-[1.4] text-[var(--text-sub)]">
        {footerText}{" "}
        <Link href={footerHref} className="link font-bold">
          {footerLinkLabel}
        </Link>
      </p>
    </div>
  );
}
