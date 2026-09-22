import Link from "next/link";

export default function Header() {
  return (
    <header className="flex h-16 items-center justify-between border-b border-zinc-200 bg-white px-6 dark:border-zinc-800 dark:bg-black">
      <span className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
        한입 링크
      </span>
      <Link
        href="/new"
        className="flex items-center gap-1.5 rounded-lg bg-[#4361ee] px-4 py-2 text-sm font-medium text-white transition-colors hover:opacity-90"
      >
        <span aria-hidden>+</span>새 링크
      </Link>
    </header>
  );
}
