import { cookies } from "next/headers";
import { captureSupabaseResponse, passThrough } from "@/lib/supabase-capture";
import { createClient } from "@/utils/supabase/server";

/**
 * POST /api/auth/reset-password  (body: FormData { password, passwordConfirm })
 * 새 비밀번호로 변경. 재설정 링크(/auth/callback)로 만든 로그인 세션이 있어야 함.
 *  - Supabase 응답 그대로: 성공 200 / 오류 예) 약한 비밀번호 422, 기존과 같은 비밀번호 422
 *  - 400 { error }: Supabase에 보내기 전 입력 검사 실패
 *  - 401 { error }: 세션 없음 (링크를 거치지 않았거나 만료됨)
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

  const password = String(formData.get("password") ?? "");
  const passwordConfirm = String(formData.get("passwordConfirm") ?? "");
  if (!password || !passwordConfirm) return fail("새 비밀번호를 모두 입력해 주세요.");
  if (password !== passwordConfirm) return fail("비밀번호가 일치하지 않습니다.");

  // 비밀번호 변경 요청(/auth/v1/user)의 Supabase 응답 원본을 보관
  const capture = captureSupabaseResponse("/auth/v1/user");
  const supabase = createClient(await cookies(), { fetch: capture.fetch });

  // 세션이 없으면 Supabase에 요청조차 가지 않으므로 직접 알림
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) {
    return fail("재설정 링크가 만료되었습니다. 비밀번호 찾기를 다시 진행해 주세요.", 401);
  }

  await supabase.auth.updateUser({ password });

  const captured = capture.get();
  if (!captured) return fail("비밀번호를 변경하지 못했습니다. 잠시 후 다시 시도해 주세요.", 502);
  return passThrough(captured);
}
