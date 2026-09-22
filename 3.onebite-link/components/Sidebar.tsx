import Link from "next/link";
import { folders } from "@/app/lib/mock-data";

export default function Sidebar({
  activeFolderId,
}: {
  activeFolderId?: string;
}) {
  return (
    <aside className="w-56 shrink-0 border-r border-[var(--border)] bg-[var(--background)] px-3 py-6">
      <nav className="flex flex-col gap-0.5">
        <Link
          href="/"
          aria-current={activeFolderId ? undefined : "true"}
          className={
            activeFolderId
              ? "nav-item rounded-md px-3 py-2 text-left text-sm text-[var(--text)]"
              : "rounded-md bg-[var(--hover-bg)] px-3 py-2 text-left text-sm font-medium text-[var(--accent)]"
          }
        >
          전체
        </Link>

        <div className="flex flex-col gap-0.5">
          {folders.map((folder) => {
            const isActive = folder.id === activeFolderId;
            return (
              <Link
                key={folder.id}
                href={`/folder/${folder.id}`}
                aria-current={isActive ? "true" : undefined}
                className={
                  isActive
                    ? "rounded-md bg-[var(--hover-bg)] px-3 py-2 text-left text-sm font-medium text-[var(--accent)]"
                    : "nav-item rounded-md px-3 py-2 text-left text-sm text-[var(--text)]"
                }
              >
                {folder.name}
              </Link>
            );
          })}
        </div>
      </nav>
    </aside>
  );
}
