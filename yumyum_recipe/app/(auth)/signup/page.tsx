import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import SignupForm from "@/components/auth/SignupForm";

export const metadata: Metadata = pageMetadata({
  title: "회원가입",
  description: "냠냠 레시피에 가입하고 유튜브 요리 영상과 함께 나만의 레시피를 모아 보세요.",
  path: "/signup",
});

export default function SignupPage() {
  return <SignupForm />;
}
