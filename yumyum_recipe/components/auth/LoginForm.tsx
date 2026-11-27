"use client";

import { useState, useTransition, type FormEvent } from "react";
import { loginErrorMessage } from "@/lib/auth-errors";
import AuthForm from "./AuthForm";
import FormField from "@/components/ui/FormField";
import KakaoLoginButton from "./KakaoLoginButton";
import Toast, { type ToastMessage } from "@/components/ui/Toast";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [pending, startTransition] = useTransition();

  // 두 칸을 모두 입력해야 버튼을 누를 수 있음 (처리 중에는 중복 클릭 방지)
  const filled = email.trim() !== "" && password !== "";

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!filled || pending) return;

    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      try {
        // 응답은 Supabase Auth가 보낸 상태 코드·본문 그대로 (입력 검사 실패만 400 { error })
        const res = await fetch("/api/auth/login", { method: "POST", body: formData });
        if (res.ok) {
          // 페이지를 새로 불러와, 브라우저에 남아 있던 이전 계정의 화면·데이터를 비우고 처음부터 다시 불러옴
          window.location.replace("/");
          return;
        }
        const body = await res.json().catch(() => null);
        setToast({ id: Date.now(), text: loginErrorMessage(res.status, body) });
      } catch {
        setToast({ id: Date.now(), text: "서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요." });
      }
    });
  }

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <AuthForm
        submitLabel={pending ? "로그인 중…" : "로그인"}
        onSubmit={handleSubmit}
        submitDisabled={!filled || pending}
        topLink={{ href: "/forgot-password", label: "비밀번호를 잊으셨나요?" }}
        belowSubmit={
          <KakaoLoginButton onError={(text) => setToast({ id: Date.now(), text })} />
        }
        footerText="아직 계정이 없으신가요?"
        footerLinkLabel="회원가입"
        footerHref="/signup"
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
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="비밀번호를 입력하세요"
            className="field"
          />
        </FormField>
      </AuthForm>
    </>
  );
}
