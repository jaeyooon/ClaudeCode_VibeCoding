import LoginForm from "@/components/LoginForm";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  // 소셜 로그인 처리에 실패해 돌아온 경우 안내 토스트를 띄운다
  const { error } = await searchParams;

  return (
    <main className="flex flex-1 items-center justify-center bg-[var(--background)] px-6 py-10">
      <LoginForm oauthFailed={error === "oauth_failed"} />
    </main>
  );
}
