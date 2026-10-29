"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Toast from "@/components/Toast";
import { createClient } from "@/utils/supabase/client";

const supabase = createClient();

// Supabase Auth 에러 코드를 한국어 메시지로 변환한다
const SIGNUP_ERROR_MESSAGES: Record<string, string> = {
  user_already_exists: "이미 가입된 이메일입니다.",
  email_exists: "이미 가입된 이메일입니다.",
  email_address_invalid: "올바른 이메일 주소를 입력해주세요.",
  validation_failed: "올바른 이메일 주소를 입력해주세요.",
  weak_password: "비밀번호는 6자 이상이어야 합니다.",
  signup_disabled: "현재 회원가입을 받을 수 없습니다.",
  over_email_send_rate_limit:
    "요청이 너무 많습니다. 잠시 후 다시 시도해주세요.",
  over_request_rate_limit: "요청이 너무 많습니다. 잠시 후 다시 시도해주세요.",
};

const DEFAULT_ERROR_MESSAGE =
  "회원가입에 실패했습니다. 잠시 후 다시 시도해주세요.";

export default function SignupForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  // 같은 메시지가 연달아 나와도 토스트가 다시 뜨도록 id를 함께 둔다
  const [toast, setToast] = useState<{ id: number; message: string } | null>(
    null,
  );
  const [isPending, setIsPending] = useState(false);
  // 상태 반영 전에 연속으로 들어오는 제출까지 막기 위한 즉시 잠금
  const submittingRef = useRef(false);

  const isFilled = Boolean(email.trim() && password && passwordConfirm);

  const showToast = (message: string) =>
    setToast((prev) => ({ id: (prev?.id ?? 0) + 1, message }));
  const closeToast = useCallback(() => setToast(null), []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isFilled || submittingRef.current) return;

    if (password !== passwordConfirm) {
      return showToast("비밀번호가 일치하지 않습니다.");
    }

    submittingRef.current = true;
    setIsPending(true);

    const fail = (message: string) => {
      showToast(message);
      submittingRef.current = false;
      setIsPending(false);
    };

    try {
      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });
      if (error) {
        return fail(
          (error.code && SIGNUP_ERROR_MESSAGES[error.code]) ??
            DEFAULT_ERROR_MESSAGE,
        );
      }

      // 성공 시에는 페이지를 떠날 때까지 버튼을 잠근 채로 둔다
      router.push("/");
    } catch {
      fail(DEFAULT_ERROR_MESSAGE);
    }
  };

  return (
    <>
      {toast && (
        <Toast key={toast.id} message={toast.message} onClose={closeToast} />
      )}

      <form
        onSubmit={handleSubmit}
        // 브라우저 기본 검증 말풍선 대신 한국어 토스트로 오류를 안내한다
        noValidate
        className="flex w-full max-w-sm flex-col gap-5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-8"
      >
        <h1 className="text-center text-2xl font-bold text-[var(--text)]">
          한입 링크
        </h1>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="email"
            className="text-sm font-medium text-[var(--text)]"
          >
            이메일
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="example@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field rounded-md border border-[var(--border)] px-3 py-2 text-base text-[var(--text)] outline-none placeholder:text-[var(--placeholder)]"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="password"
            className="text-sm font-medium text-[var(--text)]"
          >
            비밀번호
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="비밀번호를 입력하세요"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-field rounded-md border border-[var(--border)] px-3 py-2 text-base text-[var(--text)] outline-none placeholder:text-[var(--placeholder)]"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="passwordConfirm"
            className="text-sm font-medium text-[var(--text)]"
          >
            비밀번호 확인
          </label>
          <input
            id="passwordConfirm"
            name="passwordConfirm"
            type="password"
            autoComplete="new-password"
            placeholder="비밀번호를 한 번 더 입력하세요"
            value={passwordConfirm}
            onChange={(e) => setPasswordConfirm(e.target.value)}
            className="input-field rounded-md border border-[var(--border)] px-3 py-2 text-base text-[var(--text)] outline-none placeholder:text-[var(--placeholder)]"
          />
        </div>

        <button
          type="submit"
          disabled={!isFilled || isPending}
          className="btn-primary mt-2 rounded-md bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          회원가입
        </button>

        <p className="-mt-2 text-center text-xs text-[var(--text-sub)]">
          가입 시{" "}
          <Link href="/privacy" className="text-link underline">
            개인정보 처리방침
          </Link>
          에 따라 개인정보가 처리됩니다.
        </p>

        <p className="text-center text-sm text-[var(--text-sub)]">
          이미 계정이 있으신가요?{" "}
          <Link
            href="/login"
            className="text-link font-medium text-[var(--accent)]"
          >
            로그인
          </Link>
        </p>
      </form>
    </>
  );
}
