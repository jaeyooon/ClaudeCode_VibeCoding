import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";
import FormField from "@/components/FormField";

export const metadata: Metadata = {
  title: "회원가입 | My Recipe",
};

export default function SignupPage() {
  return (
    <AuthForm
      submitLabel="회원가입"
      footerText="이미 계정이 있으신가요?"
      footerLinkLabel="로그인"
      footerHref="/login"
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
          autoComplete="new-password"
          placeholder="비밀번호를 입력하세요"
          className="field"
        />
      </FormField>
      <FormField label="비밀번호 확인" htmlFor="passwordConfirm">
        <input
          id="passwordConfirm"
          name="passwordConfirm"
          type="password"
          required
          autoComplete="new-password"
          placeholder="비밀번호를 한 번 더 입력하세요"
          className="field"
        />
      </FormField>
    </AuthForm>
  );
}
