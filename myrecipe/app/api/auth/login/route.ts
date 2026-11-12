import { cookies } from "next/headers";
import { captureSupabaseResponse, passThrough } from "@/lib/supabase-capture";
import { createClient } from "@/utils/supabase/server";

/**
 * POST /api/auth/login  (body: FormData { email, password })
 * 로그인. Supabase Auth의 응답(상태 코드·본문)을 가공하지 않고 그대로 전달하고,
 * 성공하면 Supabase 세션 쿠키를 설정함. 토스트 문구는 브라우저에서 해석 (lib/auth-errors.ts)
 *  - Supabase 응답 그대로: 성공 200 / 오류 예) 이메일·비밀번호 불일치 400, 횟수 초과 429
 *  - 400 { error }: Supabase에 보내기 전 입력 검사 실패
 */
function fail(error: string, status = 400) {
  return Response.json({ error }, { status });
}

export async function POST(request: Request) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return fail("잘못된 요청입니다.");
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  // 폼에서 검사한 내용도 다시 검사 (API는 누구나 호출할 수 있으므로)
  if (!email || !password) return fail("이메일과 비밀번호를 모두 입력해 주세요.");

  // 로그인 요청(/auth/v1/token?grant_type=password)의 Supabase 응답 원본을 보관
  const capture = captureSupabaseResponse("/auth/v1/token");
  const supabase = createClient(await cookies(), { fetch: capture.fetch });
  await supabase.auth.signInWithPassword({ email, password });

  // Supabase에 연결하지 못한 경우 등 응답 원본이 없으면 직접 알림
  const captured = capture.get();
  if (!captured) return fail("로그인에 실패했습니다. 잠시 후 다시 시도해 주세요.", 502);

  return passThrough(captured);
}
