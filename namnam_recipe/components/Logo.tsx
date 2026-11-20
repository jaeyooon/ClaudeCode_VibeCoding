import Link from "next/link";

type LogoProps = {
  /** 로그인·회원가입 카드용으로 글자만 살짝 크게 (헤더는 기본 크기) */
  large?: boolean;
  /** 휴대폰(640px 미만)에서는 아이콘만 표시 (글자는 스크린리더용으로 남김). 헤더용 */
  compact?: boolean;
};

export default function Logo({ large = false, compact = false }: LogoProps) {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2">
      <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[var(--accent)] text-white">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-[18px] w-[18px]"
          aria-hidden="true"
        >
          {/* chef hat */}
          <path d="M17 21a1 1 0 0 0 1-1v-5.35c0-.457.316-.844.727-1.041a4 4 0 0 0-2.134-7.589 5 5 0 0 0-9.186 0 4 4 0 0 0-2.134 7.588c.411.198.727.585.727 1.041V20a1 1 0 0 0 1 1Z" />
          <path d="M6 17h12" />
        </svg>
      </span>
      <span
        className={`${large ? "text-[21px]" : "text-[20px]"} ${compact ? "max-sm:sr-only" : ""} font-bold tracking-tight text-[var(--text)]`}
      >
        마이 레시피
      </span>
    </Link>
  );
}
