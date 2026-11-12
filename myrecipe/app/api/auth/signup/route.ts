import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";

/**
 * POST /api/auth/signup  (body: FormData { email, password, passwordConfirm })
 * 회원가입. Supabase Auth의 응답(상태 코드·본문)을 가공하지 않고 그대로 전달하고,
 * 성공하면 Supabase 세션 쿠키를 설정함. 토스트 문구는 브라우저에서 해석 (lib/auth-errors.ts)
 *  - Supabase 응답 그대로: 성공 200 / 오류 예) 약한 비밀번호 422, 잘못된 이메일 400, 횟수 초과 429
 *  - 400 { error }: Supabase에 보내기 전 입력 검사 실패
 *  - 400 + Supabase 본문: 이미 가입된 이메일 (아래 주석 참고)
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
  const password = String(formData.get("password") ?? "");
  const passwordConfirm = String(formData.get("passwordConfirm") ?? "");

  // 폼에서 검사한 내용도 다시 검사 (API는 누구나 호출할 수 있으므로)
  if (!email || !password || !passwordConfirm) return fail("이메일과 비밀번호를 모두 입력해 주세요.");
  if (!EMAIL_PATTERN.test(email)) return fail("올바른 이메일 주소를 입력해 주세요.");
  if (password !== passwordConfirm) return fail("비밀번호가 일치하지 않습니다.");

  // supabase-js는 오류를 객체로 바꾸며 원래 응답 본문을 버리므로, fetch를 감싸 가입 요청의 응답 원본을 보관
  let supabaseResponse: { status: number; body: string } | null = null;
  const captureFetch: typeof fetch = async (input, init) => {
    const res = await fetch(input, init);
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (new URL(url).pathname.endsWith("/auth/v1/signup")) {
      supabaseResponse = { status: res.status, body: await res.clone().text() };
    }
    return res;
  };

  const supabase = createClient(await cookies(), { fetch: captureFetch });
  const { data, error } = await supabase.auth.signUp({ email, password });

  // Supabase에 연결하지 못한 경우 등 응답 원본이 없으면 직접 알림
  const captured = supabaseResponse as { status: number; body: string } | null;
  if (!captured) return fail(error ? "회원가입에 실패했습니다. 잠시 후 다시 시도해 주세요." : "잘못된 응답입니다.", 502);

  // 이메일 인증을 쓰는 경우, 이미 가입된 이메일이면 Supabase는 오류 대신 200과 identities가 빈 사용자를 돌려줌.
  // 상태 코드를 그대로 보내면 성공으로 처리되므로 이 경우만 400으로 바꾸고, 본문은 그대로 전달
  const existingUser = !error && data.user?.identities?.length === 0;
  const status = existingUser ? 400 : captured.status;

  return new Response(captured.body, {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
