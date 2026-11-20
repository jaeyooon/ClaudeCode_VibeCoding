/**
 * 회원가입·로그인·비밀번호 재설정 API 응답 → 토스트에 보여 줄 한국어 문구.
 * /api/auth/* 는 Supabase Auth의 응답을 그대로 전달하므로, 여기서 Supabase 오류 코드를 해석함.
 */
const AUTH_ERRORS: Record<string, string> = {
  // 회원가입
  email_exists: "이미 회원가입된 계정입니다.",
  user_already_exists: "이미 회원가입된 계정입니다.",
  weak_password: "비밀번호가 너무 약합니다. 6자 이상으로 입력해 주세요.",
  email_address_invalid: "사용할 수 없는 이메일 주소입니다.",
  // Supabase 기본 메일 서버는 허용된 주소로만 인증 메일을 보냄
  email_address_not_authorized: "이 이메일 주소로는 인증 메일을 보낼 수 없습니다.",
  signup_disabled: "지금은 회원가입을 할 수 없습니다.",
  // 로그인
  invalid_credentials: "이메일 또는 비밀번호가 올바르지 않습니다.",
  email_not_confirmed: "이메일 인증이 완료되지 않았습니다. 메일함에서 인증 링크를 눌러 주세요.",
  user_banned: "이용이 제한된 계정입니다.",
  // 비밀번호 재설정
  same_password: "기존 비밀번호와 다른 비밀번호를 입력해 주세요.",
  session_not_found: "재설정 링크가 만료되었습니다. 비밀번호 찾기를 다시 진행해 주세요.",
  session_expired: "재설정 링크가 만료되었습니다. 비밀번호 찾기를 다시 진행해 주세요.",
  otp_expired: "재설정 링크가 만료되었습니다. 비밀번호 찾기를 다시 진행해 주세요.",
  // 공통
  validation_failed: "이메일 또는 비밀번호 형식이 올바르지 않습니다.",
  email_provider_disabled: "지금은 이메일로 이용할 수 없습니다.",
  over_email_send_rate_limit: "잠시 후 다시 시도해 주세요. (인증 메일 발송 횟수 초과)",
  over_request_rate_limit: "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.",
};

type Body = Record<string, unknown> | null;

/** 응답 본문에 identities가 빈 사용자가 있으면 이미 가입된 이메일 (이메일 인증을 쓰는 경우) */
function isExistingUser(body: Body): boolean {
  const user = (body?.user ?? body) as { identities?: unknown } | null | undefined;
  return Array.isArray(user?.identities) && user.identities.length === 0;
}

function authErrorMessage(status: number, body: Body, fallback: string): string {
  // 우리 서버가 Supabase에 보내기 전에 거절한 경우: { error: "한국어 문구" }
  if (typeof body?.error === "string" && !body.code && !body.error_code) return body.error;

  // Supabase 오류 본문: 새 형식 { code: "invalid_credentials", message } / 옛 형식 { code: 400, error_code, msg }
  const code = typeof body?.code === "string" ? body.code : typeof body?.error_code === "string" ? body.error_code : null;
  if (code && AUTH_ERRORS[code]) return AUTH_ERRORS[code];
  if (status === 429) return AUTH_ERRORS.over_request_rate_limit;
  return fallback;
}

export function signupErrorMessage(status: number, body: Body): string {
  if (isExistingUser(body)) return AUTH_ERRORS.email_exists;
  return authErrorMessage(status, body, "회원가입에 실패했습니다. 잠시 후 다시 시도해 주세요.");
}

export function loginErrorMessage(status: number, body: Body): string {
  return authErrorMessage(status, body, "로그인에 실패했습니다. 잠시 후 다시 시도해 주세요.");
}

export function forgotPasswordErrorMessage(status: number, body: Body): string {
  return authErrorMessage(status, body, "재설정 링크를 보내지 못했습니다. 잠시 후 다시 시도해 주세요.");
}

export function resetPasswordErrorMessage(status: number, body: Body): string {
  return authErrorMessage(status, body, "비밀번호를 변경하지 못했습니다. 잠시 후 다시 시도해 주세요.");
}
