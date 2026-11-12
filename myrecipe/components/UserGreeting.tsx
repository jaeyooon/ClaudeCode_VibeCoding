import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { UserIcon } from "./icons";

/**
 * 헤더의 "○○님" 표시. 로그인하지 않았으면 아무것도 표시하지 않음.
 * 회원가입 때 이름을 받지 않으므로 이메일의 @ 앞부분을 이름으로 사용.
 * 쿠키를 읽으므로 Suspense 안에서 사용할 것 (Cache Components)
 */
export default async function UserGreeting() {
  const supabase = createClient(await cookies());
  // getClaims: 쿠키의 토큰 서명을 검증한 뒤 내용을 돌려줌 (쿠키 값을 그대로 믿지 않음)
  const { data } = await supabase.auth.getClaims();
  const email = data?.claims.email;
  if (typeof email !== "string" || !email) return null;

  const name = email.split("@")[0];
  return (
    // 휴대폰에서는 버튼 자리를 위해 이름 칸을 좁힘 (긴 이름은 말줄임)
    <span className="mr-1 flex max-w-[96px] min-w-0 items-center sm:mr-2 sm:max-w-[180px] gap-1.5 text-[14px] font-bold text-[var(--text)]" title={email}>
      <span className="shrink-0 text-[var(--accent-text)]">
        <UserIcon />
      </span>
      {/* 이름에 노란 형광펜 표시 (globals.css .highlighter) */}
      <span className="highlighter truncate">{name}님</span>
    </span>
  );
}
