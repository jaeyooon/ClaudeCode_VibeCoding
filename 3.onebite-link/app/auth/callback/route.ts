import { cookies } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

// 이메일 링크(비밀번호 리셋 등)로 돌아온 사용자의 인증 코드를 세션으로 교환한 뒤
// next 경로로 보낸다. 코드가 없거나 만료되었으면 비밀번호 찾기 페이지로 돌려보낸다.
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";
  // 외부 주소로의 리다이렉트를 막기 위해 내부 경로만 허용한다
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";

  if (code) {
    const supabase = createClient(await cookies());
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(safeNext, request.url));
    }
  }

  return NextResponse.redirect(
    new URL("/forgot-password?error=invalid_link", request.url),
  );
}
