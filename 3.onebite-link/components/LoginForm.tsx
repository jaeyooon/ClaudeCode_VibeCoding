"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Toast from "@/components/Toast";
import { createClient } from "@/utils/supabase/client";

const supabase = createClient();

// Supabase Auth 에러 코드를 한국어 메시지로 변환한다
const LOGIN_ERROR_MESSAGES: Record<string, string> = {
  invalid_credentials: "이메일 또는 비밀번호가 올바르지 않습니다.",
  email_not_confirmed: "이메일 인증을 완료한 뒤 로그인해주세요.",
  user_banned: "이용이 제한된 계정입니다.",
  validation_failed: "올바른 이메일 주소를 입력해주세요.",
  over_request_rate_limit: "요청이 너무 많습니다. 잠시 후 다시 시도해주세요.",
};

const DEFAULT_ERROR_MESSAGE =
  "로그인에 실패했습니다. 잠시 후 다시 시도해주세요.";

const OAUTH_ERROR_MESSAGE =
  "카카오 로그인에 실패했습니다. 잠시 후 다시 시도해주세요.";

export default function LoginForm({
  oauthFailed = false,
}: {
  /** 소셜 로그인 처리에 실패해 돌아온 경우 true */
  oauthFailed?: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // 같은 메시지가 연달아 나와도 토스트가 다시 뜨도록 id를 함께 둔다
  const [toast, setToast] = useState<{ id: number; message: string } | null>(
    oauthFailed ? { id: 0, message: OAUTH_ERROR_MESSAGE } : null,
  );
  const [isPending, setIsPending] = useState(false);
  // 상태 반영 전에 연속으로 들어오는 제출까지 막기 위한 즉시 잠금
  const submittingRef = useRef(false);

  const isFilled = Boolean(email.trim() && password);

  const showToast = (message: string) =>
    setToast((prev) => ({ id: (prev?.id ?? 0) + 1, message }));
  const closeToast = useCallback(() => setToast(null), []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isFilled || submittingRef.current) return;

    submittingRef.current = true;
    setIsPending(true);

    const fail = (message: string) => {
      showToast(message);
      submittingRef.current = false;
      setIsPending(false);
    };

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        return fail(
          (error.code && LOGIN_ERROR_MESSAGES[error.code]) ??
            DEFAULT_ERROR_MESSAGE,
        );
      }

      // 성공 시에는 페이지를 떠날 때까지 버튼을 잠근 채로 둔다
      router.push("/");
    } catch {
      fail(DEFAULT_ERROR_MESSAGE);
    }
  };

  const handleKakaoLogin = async () => {
    if (submittingRef.current) return;

    submittingRef.current = true;
    setIsPending(true);

    const fail = () => {
      showToast(OAUTH_ERROR_MESSAGE);
      submittingRef.current = false;
      setIsPending(false);
    };

    try {
      // 카카오 인증을 마치면 콜백에서 인증 코드를 세션으로 바꾼 뒤 인덱스 페이지로 이동한다
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "kakao",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/`,
        },
      });
      // 성공 시에는 카카오 인증 페이지로 이동하므로 버튼을 잠근 채로 둔다
      if (error) fail();
    } catch {
      fail();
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
            autoComplete="current-password"
            placeholder="비밀번호를 입력하세요"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-field rounded-md border border-[var(--border)] px-3 py-2 text-base text-[var(--text)] outline-none placeholder:text-[var(--placeholder)]"
          />
        </div>

        <button
          type="submit"
          disabled={!isFilled || isPending}
          className="btn-primary mt-2 rounded-md bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          로그인
        </button>

        <button
          type="button"
          onClick={handleKakaoLogin}
          disabled={isPending}
          className="btn-kakao -mt-2 overflow-hidden rounded-md disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Image
            src="/kakao_login_large_wide.png"
            alt="카카오 로그인"
            width={600}
            height={90}
            className="h-auto w-full"
          />
        </button>

        <Link
          href="/forgot-password"
          className="text-link self-center text-sm text-[var(--text-sub)]"
        >
          비밀번호를 잊으셨나요?
        </Link>

        <p className="text-center text-sm text-[var(--text-sub)]">
          아직 계정이 없으신가요?{" "}
          <Link
            href="/signup"
            className="text-link font-medium text-[var(--accent)]"
          >
            회원가입
          </Link>
        </p>
      </form>
    </>
  );
}
