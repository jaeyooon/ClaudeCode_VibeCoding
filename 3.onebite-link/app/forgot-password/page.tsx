import ForgotPasswordForm from "@/components/ForgotPasswordForm";

export default async function ForgotPasswordPage({
  searchParams,
}: PageProps<"/forgot-password">) {
  // 리셋 링크 처리에 실패해 돌아온 경우 안내 토스트를 띄운다
  const { error } = await searchParams;

  return (
    <main className="flex flex-1 items-center justify-center bg-[var(--background)] px-6 py-10">
      <ForgotPasswordForm invalidLink={error === "invalid_link"} />
    </main>
  );
}
