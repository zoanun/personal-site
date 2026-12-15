import Link from "next/link";
import type { ReactElement } from "react";
import { CornerDownRight } from "lucide-react";
import type { NoteRef } from "@/lib/vault";

interface BacklinksProps {
  links: NoteRef[];
}

export function Backlinks({ links }: BacklinksProps): ReactElement | null {
  if (links.length === 0) return null;
  return (
    <aside className="mt-16 rounded-2xl border border-border bg-hue-soft/50 p-5 sm:p-6">
      <h2 className="mb-4 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-muted">
        <CornerDownRight aria-hidden className="h-3.5 w-3.5" />
        被引用
      </h2>
      <ul className="flex flex-wrap gap-2 text-sm">
        {links.map((n) => (
          <li key={`${n.section}/${n.slug}`}>
            <Link
              href={n.isIndex ? `/${n.section}` : `/${n.section}/${n.slug}`}
              className="inline-flex rounded-full border border-border bg-background px-3 py-1 transition hover:border-hue-line hover:text-hue-ink"
            >
              {n.title}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}
