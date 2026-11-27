"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { signupErrorMessage } from "@/lib/auth-errors";
import AuthForm from "./AuthForm";
import FormField from "@/components/ui/FormField";
import Toast, { type ToastMessage } from "@/components/ui/Toast";

export default function SignupForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [pending, startTransition] = useTransition();

  // 세 칸을 모두 입력해야 버튼을 누를 수 있음 (처리 중에는 중복 클릭 방지)
  const filled = email.trim() !== "" && password !== "" && passwordConfirm !== "";

  function showError(text: string) {
    setToast({ id: Date.now(), text });
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!filled || pending) return;

    if (password !== passwordConfirm) {
      showError("비밀번호가 일치하지 않습니다.");
      return;
    }

    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      try {
        // 응답은 Supabase Auth가 보낸 상태 코드·본문 그대로 (입력 검사 실패만 400 { error })
        const res = await fetch("/api/auth/signup", { method: "POST", body: formData });
        if (res.ok) {
          // 페이지를 새로 불러와, 브라우저에 남아 있던 이전 계정의 화면·데이터를 비우고 처음부터 다시 불러옴
          window.location.replace("/");
          return;
        }
        const body = await res.json().catch(() => null);
        showError(signupErrorMessage(res.status, body));
      } catch {
        showError("서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.");
      }
    });
  }

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <AuthForm
        submitLabel={pending ? "가입 중…" : "회원가입"}
        onSubmit={handleSubmit}
        submitDisabled={!filled || pending}
        footerText="이미 계정이 있으신가요?"
        footerLinkLabel="로그인"
        footerHref="/login"
        belowSubmit={
          <Link
            href="/privacy"
            className="self-center text-[13px] leading-[1.4] text-[var(--text-sub)] hover:underline"
          >
            개인정보 처리방침
          </Link>
        }
      >
        <FormField label="이메일" htmlFor="email">
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="example@email.com"
            className="field"
          />
        </FormField>
        <FormField label="비밀번호" htmlFor="password">
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="비밀번호를 입력하세요"
            className="field"
          />
        </FormField>
        <FormField label="비밀번호 확인" htmlFor="passwordConfirm">
          <input
            id="passwordConfirm"
            name="passwordConfirm"
            type="password"
            required
            autoComplete="new-password"
            value={passwordConfirm}
            onChange={(e) => setPasswordConfirm(e.target.value)}
            placeholder="비밀번호를 한 번 더 입력하세요"
            className="field"
          />
        </FormField>
      </AuthForm>
    </>
  );
}
