import type { BookmarkLink } from "@/app/lib/mock-data";
import { folders } from "@/app/lib/mock-data";

export default function LinkCard({ link }: { link: BookmarkLink }) {
  const folder = folders.find((folder) => folder.id === link.folderId);

  return (
    <a
      href={`https://${link.url}`}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950"
    >
      <div className="flex flex-1 flex-col gap-1 p-4">
        {folder && (
          <span className="mb-1 inline-flex w-fit items-center rounded-full bg-[#4361ee]/10 px-2.5 py-0.5 text-xs font-medium text-[#4361ee] dark:bg-[#4361ee]/20">
            {folder.name}
          </span>
        )}
        <h3 className="line-clamp-1 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
          {link.title}
        </h3>
        <p className="line-clamp-2 text-xs text-zinc-500 dark:text-zinc-400">
          {link.description}
        </p>
        <span className="mt-2 text-xs text-[#4361ee]">{link.url}</span>
      </div>
    </a>
  );
}
