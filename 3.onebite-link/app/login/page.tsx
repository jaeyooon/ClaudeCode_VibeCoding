import Link from "next/link";

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-[var(--background)] px-6 py-10">
      {/* 로그인 기능은 아직 구현하지 않으므로 UI만 배치한다 */}
      <form className="flex w-full max-w-sm flex-col gap-5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-8">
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
            className="input-field rounded-md border border-[var(--border)] px-3 py-2 text-base text-[var(--text)] outline-none placeholder:text-[var(--placeholder)]"
          />
        </div>

        <button
          type="button"
          className="btn-primary mt-2 rounded-md bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white"
        >
          로그인
        </button>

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
    </main>
  );
}
