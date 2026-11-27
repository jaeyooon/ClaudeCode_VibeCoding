"use client";

import { useState, useTransition, type FormEvent } from "react";
import { resetPasswordErrorMessage } from "@/lib/auth-errors";
import AuthForm from "./AuthForm";
import FormField from "@/components/ui/FormField";
import Toast, { type ToastMessage } from "@/components/ui/Toast";

/**
 * 비밀번호 재설정: 메일의 재설정 링크(/auth/callback)를 거쳐 들어와 새 비밀번호를 입력함.
 * 성공하면 인덱스 페이지로 이동 (링크로 만든 로그인 세션이 그대로 유지됨).
 */
export default function ResetPasswordForm() {
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [pending, startTransition] = useTransition();

  const filled = password !== "" && passwordConfirm !== "";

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
        // 응답은 Supabase Auth가 보낸 상태 코드·본문 그대로 (입력 검사 실패 400, 세션 없음 401 { error })
        const res = await fetch("/api/auth/reset-password", { method: "POST", body: formData });
        if (res.ok) {
          // 페이지를 새로 불러와 헤더 등에 로그인 상태를 반영하며 인덱스로 이동
          window.location.replace("/");
          return;
        }
        const body = await res.json().catch(() => null);
        showError(resetPasswordErrorMessage(res.status, body));
      } catch {
        showError("서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.");
      }
    });
  }

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <AuthForm
        submitLabel={pending ? "변경 중…" : "비밀번호 변경"}
        onSubmit={handleSubmit}
        submitDisabled={!filled || pending}
        footerText="링크가 만료되었나요?"
        footerLinkLabel="재설정 링크 다시 받기"
        footerHref="/forgot-password"
      >
        <p className="text-center text-[14px] leading-[1.6] text-[var(--text-sub)]">새로 사용할 비밀번호를 입력해 주세요.</p>
        <FormField label="새 비밀번호" htmlFor="password">
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="6자 이상 입력하세요"
            className="field"
          />
        </FormField>
        <FormField label="새 비밀번호 확인" htmlFor="passwordConfirm">
          <input
            id="passwordConfirm"
            name="passwordConfirm"
            type="password"
            required
            autoComplete="new-password"
            value={passwordConfirm}
            onChange={(e) => setPasswordConfirm(e.target.value)}
            placeholder="새 비밀번호를 한 번 더 입력하세요"
            className="field"
          />
        </FormField>
      </AuthForm>
    </>
  );
}
