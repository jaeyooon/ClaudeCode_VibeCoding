"use client";

import type { FormEvent, ReactNode } from "react";
import Link from "next/link";
import Logo from "@/components/layout/Logo";

type AuthFormProps = {
  submitLabel: string;
  /**
   * 제출 처리. 넘기지 않으면 제출만 막음 (기능이 아직 없는 로그인 페이지).
   * 막지 않으면 브라우저 기본 동작(GET)으로 비밀번호가 주소창에 노출됨.
   */
  onSubmit?: (e: FormEvent<HTMLFormElement>) => void;
  /** true면 버튼 비활성화 (입력이 덜 됐거나 처리 중일 때) */
  submitDisabled?: boolean;
  /** 버튼 아래, footer 문구보다 위에 둘 링크 (로그인 페이지의 "비밀번호를 잊으셨나요?") */
  topLink?: { href: string; label: string };
  /** 제출 버튼 바로 아래에 둘 내용 (로그인 페이지의 카카오 로그인 버튼) */
  belowSubmit?: ReactNode;
  /** 버튼 아래 링크 앞의 문구와 링크 */
  footerText: string;
  footerLinkLabel: string;
  footerHref: string;
  /** 이메일·비밀번호 입력칸들 */
  children: ReactNode;
};

/** 로그인·회원가입 공통 카드 */
export default function AuthForm({
  submitLabel,
  onSubmit = (e) => e.preventDefault(),
  submitDisabled = false,
  topLink,
  belowSubmit,
  footerText,
  footerLinkLabel,
  footerHref,
  children,
}: AuthFormProps) {
  return (
    <div className="card flex flex-col gap-7 p-6 sm:p-7">
      <div className="flex justify-center">
        <Logo large />
      </div>

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        {children}
        <div className="mt-1 flex flex-col gap-3">
          <button
            type="submit"
            disabled={submitDisabled}
            className="btn btn-primary w-full px-6 py-3.5 text-[16px]"
          >
            {submitLabel}
          </button>
          {belowSubmit}
        </div>
      </form>

      <div className="flex flex-col items-center gap-2.5">
        {topLink && (
          <Link href={topLink.href} className="link text-[13px] leading-[1.4] font-bold">
            {topLink.label}
          </Link>
        )}
        <p className="text-center text-[13px] leading-[1.4] text-[var(--text-sub)]">
          {footerText}{" "}
          <Link href={footerHref} className="link font-bold">
            {footerLinkLabel}
          </Link>
        </p>
      </div>
    </div>
  );
}
