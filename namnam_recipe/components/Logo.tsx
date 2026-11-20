import Link from "next/link";
import { APP_NAME } from "@/lib/site";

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
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-[25px] w-[25px]"
          aria-hidden="true"
        >
          {/* cute cat: 둥근 얼굴 + 뾰족 귀 */}
          <path d="M4.5 11 4 4.5l5 3.3Q12 7 15 7.8l5-3.3-.5 6.5C21 17 17 20.5 12 20.5S3 17 4.5 11Z" />
          {/* 동그란 눈 */}
          <circle cx="8.8" cy="13.4" r="1.15" fill="currentColor" stroke="none" />
          <circle cx="15.2" cy="13.4" r="1.15" fill="currentColor" stroke="none" />
          {/* 볼터치 */}
          <circle cx="6.9" cy="15.9" r="1" fill="#FFB3C1" stroke="none" />
          <circle cx="17.1" cy="15.9" r="1" fill="#FFB3C1" stroke="none" />
          {/* ω 입 */}
          <path d="M10 16.2q1 1.1 2 0 1 1.1 2 0" strokeWidth={1.3} />
        </svg>
      </span>
      <span
        className={`${large ? "text-[21px]" : "text-[20px]"} ${compact ? "max-sm:sr-only" : ""} font-bold tracking-tight text-[var(--text)]`}
      >
        {APP_NAME}
      </span>
    </Link>
  );
}
