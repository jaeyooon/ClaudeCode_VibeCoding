import type { Metadata } from "next";
import SignupForm from "@/components/SignupForm";

export const metadata: Metadata = {
  title: "회원가입 | My Recipe",
};

export default function SignupPage() {
  return <SignupForm />;
}
