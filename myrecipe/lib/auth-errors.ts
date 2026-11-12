/**
 * 회원가입 API 응답 → 토스트에 보여 줄 한국어 문구.
 * /api/auth/signup은 Supabase Auth의 응답을 그대로 전달하므로, 여기서 Supabase 오류 코드를 해석함.
 */
const SIGNUP_ERRORS: Record<string, string> = {
  email_exists: "이미 회원가입된 계정입니다.",
  user_already_exists: "이미 회원가입된 계정입니다.",
  weak_password: "비밀번호가 너무 약합니다. 6자 이상으로 입력해 주세요.",
  email_address_invalid: "사용할 수 없는 이메일 주소입니다.",
  // Supabase 기본 메일 서버는 허용된 주소로만 인증 메일을 보냄
  email_address_not_authorized: "이 이메일 주소로는 인증 메일을 보낼 수 없습니다.",
  validation_failed: "이메일 또는 비밀번호 형식이 올바르지 않습니다.",
  signup_disabled: "지금은 회원가입을 할 수 없습니다.",
  email_provider_disabled: "지금은 이메일 회원가입을 할 수 없습니다.",
  over_email_send_rate_limit: "잠시 후 다시 시도해 주세요. (인증 메일 발송 횟수 초과)",
  over_request_rate_limit: "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.",
};

const FALLBACK = "회원가입에 실패했습니다. 잠시 후 다시 시도해 주세요.";

type Body = Record<string, unknown> | null;

/** 응답 본문에 identities가 빈 사용자가 있으면 이미 가입된 이메일 (이메일 인증을 쓰는 경우) */
function isExistingUser(body: Body): boolean {
  const user = (body?.user ?? body) as { identities?: unknown } | null | undefined;
  return Array.isArray(user?.identities) && user.identities.length === 0;
}

export function signupErrorMessage(status: number, body: Body): string {
  // 우리 서버가 Supabase에 보내기 전에 거절한 경우: { error: "한국어 문구" }
  if (typeof body?.error === "string" && !body.code && !body.error_code) return body.error;
  if (isExistingUser(body)) return SIGNUP_ERRORS.email_exists;

  // Supabase 오류 본문: 새 형식 { code: "weak_password", message } / 옛 형식 { code: 422, error_code, msg }
  const code = typeof body?.code === "string" ? body.code : typeof body?.error_code === "string" ? body.error_code : null;
  if (code && SIGNUP_ERRORS[code]) return SIGNUP_ERRORS[code];
  if (status === 429) return SIGNUP_ERRORS.over_request_rate_limit;
  return FALLBACK;
}
