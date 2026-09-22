import Link from "next/link";
import { folders } from "@/app/lib/mock-data";

export default function Sidebar({
  activeFolderId,
}: {
  activeFolderId?: string;
}) {
  return (
    <aside className="w-56 shrink-0 border-r border-zinc-200 bg-white px-4 py-6 dark:border-zinc-800 dark:bg-black">
      <nav className="flex flex-col gap-1">
        <Link
          href="/"
          aria-current={activeFolderId ? undefined : "true"}
          className={
            activeFolderId
              ? "rounded-lg px-3 py-2 text-left text-sm text-zinc-700 transition-colors hover:bg-[#4361ee]/10 hover:text-[#4361ee] dark:text-zinc-300"
              : "rounded-lg bg-[#4361ee] px-3 py-2 text-left text-sm font-medium text-white"
          }
        >
          All
        </Link>

        <div className="mt-3 flex flex-col gap-1">
          {folders.map((folder) => {
            const isActive = folder.id === activeFolderId;
            return (
              <Link
                key={folder.id}
                href={`/folder/${folder.id}`}
                aria-current={isActive ? "true" : undefined}
                className={
                  isActive
                    ? "flex items-center justify-between rounded-lg bg-[#4361ee] px-3 py-2 text-left text-sm font-medium text-white"
                    : "flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-zinc-700 transition-colors hover:bg-[#4361ee]/10 hover:text-[#4361ee] dark:text-zinc-300"
                }
              >
                <span>{folder.name}</span>
                <span
                  className={
                    isActive
                      ? "text-xs text-white/80"
                      : "text-xs text-zinc-400"
                  }
                >
                  {folder.count}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </aside>
  );
}
