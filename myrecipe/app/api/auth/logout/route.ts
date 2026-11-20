import { cookies } from "next/headers";
import { captureSupabaseResponse, passThrough } from "@/lib/supabase-capture";
import { createClient } from "@/utils/supabase/server";

/**
 * POST /api/auth/logout
 * 로그아웃. 지금 이 기기의 세션만 끝내고(scope: local) Supabase 세션 쿠키를 지움.
 *  - Supabase 응답 그대로: 성공 204 / 오류 시 Supabase 상태 코드
 *  - 204: 이미 로그아웃된 상태 (Supabase에 보낼 요청이 없음)
 *  - 502 { error }: Supabase에 연결하지 못함
 */
export async function POST() {
  // 로그아웃 요청(/auth/v1/logout)의 Supabase 응답 원본을 보관
  const capture = captureSupabaseResponse("/auth/v1/logout");
  const supabase = createClient(await cookies(), { fetch: capture.fetch });
  const { error } = await supabase.auth.signOut({ scope: "local" });

  const captured = capture.get();
  if (captured) {
    // 204 No Content는 본문을 가질 수 없음
    return captured.status === 204 ? new Response(null, { status: 204 }) : passThrough(captured);
  }
  if (error) return Response.json({ error: "로그아웃에 실패했습니다. 잠시 후 다시 시도해 주세요." }, { status: 502 });
  return new Response(null, { status: 204 });
}
