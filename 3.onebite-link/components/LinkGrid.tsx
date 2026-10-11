"use client";

import { useBookmarks } from "@/contexts/BookmarkContext";
import LinkCard from "@/components/LinkCard";

export default function LinkGrid({ folderId }: { folderId?: string }) {
  const { links } = useBookmarks();
  const visibleLinks = folderId
    ? links.filter((link) => link.folderId === folderId)
    : links;

  return (
    <section className="flex-1 px-8 py-10">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visibleLinks.map((link) => (
          <LinkCard key={link.id} link={link} />
        ))}
      </div>
    </section>
  );
}
