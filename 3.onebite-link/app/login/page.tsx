import LoginForm from "@/components/LoginForm";
import { createPageMetadata } from "@/app/lib/metadata";

export const metadata = createPageMetadata({
  title: "로그인",
  description: "한입 링크에 로그인하고 저장한 링크를 확인하세요",
  path: "/login",
});

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  // 소셜 로그인 처리에 실패해 돌아온 경우 안내 토스트를 띄운다
  const { error } = await searchParams;

  return (
    <main className="flex flex-1 items-center justify-center bg-[var(--background)] px-6 py-10">
      <LoginForm oauthFailed={error === "oauth_failed"} />
    </main>
  );
}
