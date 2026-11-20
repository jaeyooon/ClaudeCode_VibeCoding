import { cookies } from "next/headers";
import { captureSupabaseResponse, passThrough } from "@/lib/supabase-capture";
import { createClient } from "@/utils/supabase/server";

/**
 * POST /api/auth/forgot-password  (body: FormData { email })
 * 입력한 이메일로 비밀번호 재설정 링크를 보냄.
 * 링크를 누르면 /auth/callback에서 로그인 세션을 만든 뒤 /reset-password로 이동.
 *  - Supabase 응답 그대로: 성공 200 / 오류 예) 잘못된 이메일 400, 메일 발송 횟수 초과 429
 *  - 400 { error }: Supabase에 보내기 전 입력 검사 실패
 * 가입되지 않은 이메일이어도 Supabase는 200을 돌려줌 (어떤 이메일이 가입돼 있는지 알 수 없게 하려는 것)
 *
 * PKCE 방식이라 확인용 값(code verifier)이 이 브라우저의 쿠키에 저장되므로,
 * 메일의 링크는 요청한 브라우저에서 열어야 함.
 */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
  if (!email) return fail("이메일을 입력해 주세요.");
  if (!EMAIL_PATTERN.test(email)) return fail("올바른 이메일 주소를 입력해 주세요.");

  // 링크를 누르면 돌아올 주소. Supabase 대시보드의 Redirect URLs에 등록돼 있어야 함
  const redirectTo = new URL("/auth/callback?next=/reset-password", request.url).href;

  // 재설정 메일 요청(/auth/v1/recover)의 Supabase 응답 원본을 보관
  const capture = captureSupabaseResponse("/auth/v1/recover");
  const supabase = createClient(await cookies(), { fetch: capture.fetch });
  await supabase.auth.resetPasswordForEmail(email, { redirectTo });

  const captured = capture.get();
  if (!captured) return fail("재설정 링크를 보내지 못했습니다. 잠시 후 다시 시도해 주세요.", 502);
  return passThrough(captured);
}
