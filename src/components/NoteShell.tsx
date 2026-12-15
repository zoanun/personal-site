import Link from "next/link";
import type { ReactElement, ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { ItemIcon } from "@/components/ItemIcon";
import { accentStyle } from "@/lib/accent";

interface NoteShellProps {
  section: string;        // section slug, e.g., "now"
  sectionHeading: string; // human heading, e.g., "我正在做的事"
  hue: number;            // 版块主色色相
  noteTitle?: string;     // omit for INDEX
  /** 这篇笔记在首页卡片上的图标和标签(卡片标题链到这篇时才有) */
  card?: { icon?: string; title: string; chips: string[] };
  children: ReactNode;
  /** 正文之后、反链之前的额外内容(版块目录页放项目卡片) */
  after?: ReactNode;
  backlinks?: ReactNode;
}

export function NoteShell({
  section,
  sectionHeading,
  hue,
  noteTitle,
  card,
  children,
  after,
  backlinks,
}: NoteShellProps): ReactElement {
  return (
    <div className="accent relative" style={accentStyle(hue)}>
      <div className="note-glow" aria-hidden />
      <div className="mx-auto w-full max-w-3xl px-6 sm:px-8 lg:px-12 pt-24 pb-16">
        <nav className="mb-10 flex flex-wrap items-center gap-2 text-sm text-muted">
          <Link
            href={`/#${section}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/70 px-3 py-1 backdrop-blur-sm transition hover:border-hue-line hover:text-hue-ink"
            aria-label="返回主页对应版块"
          >
            <ArrowLeft aria-hidden className="h-3.5 w-3.5" />
            首页
          </Link>
          <span aria-hidden className="text-border">/</span>
          {noteTitle ? (
            <Link href={`/${section}`} className="transition hover:text-hue-ink">
              {sectionHeading}
            </Link>
          ) : (
            <span className="text-hue-ink">{sectionHeading}</span>
          )}
          {noteTitle && (
            <>
              <span aria-hidden className="text-border">/</span>
              <span className="text-foreground/80">{noteTitle}</span>
            </>
          )}
        </nav>

        {card && (
          <div className="mb-6 flex items-center gap-4">
            <ItemIcon name={card.icon} fallback={card.title} size="lg" />
            {card.chips.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {card.chips.map((chip: string) => (
                  <span key={chip} className="rounded-full bg-hue-soft px-2.5 py-0.5 text-xs text-hue-ink ring-1 ring-inset ring-hue-line">
                    {chip}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        <article className="prose">{children}</article>
        {after}
        {backlinks}
      </div>
    </div>
  );
}
