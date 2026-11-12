import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";
import FormField from "@/components/FormField";

export const metadata: Metadata = {
  title: "로그인 | My Recipe",
};

export default function LoginPage() {
  return (
    <AuthForm
      submitLabel="로그인"
      footerText="아직 계정이 없으신가요?"
      footerLinkLabel="회원가입"
      footerHref="/signup"
    >
      <FormField label="이메일" htmlFor="email">
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="example@email.com"
          className="field"
        />
      </FormField>
      <FormField label="비밀번호" htmlFor="password">
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="비밀번호를 입력하세요"
          className="field"
        />
      </FormField>
    </AuthForm>
  );
}
