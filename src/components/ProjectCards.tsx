import Link from "next/link";
import type { ReactElement } from "react";
import { clsx } from "clsx";
import { ArrowUpRight } from "lucide-react";
import { ItemIcon } from "@/components/ItemIcon";
import { Markdown } from "@/components/Markdown";
import { metaChips } from "@/lib/chips";
import type { SectionItem, SectionSlug } from "@/lib/content";
import { resolveWikiLink } from "@/lib/remark-wiki-link";
import type { VaultIndex } from "@/lib/vault";

interface ProjectCardsProps {
  items: SectionItem[];
  vault: VaultIndex;
  currentSection: SectionSlug;
  /** 首页一屏空间有限,描述截成 3 行;版块目录页显示全文 */
  clampDesc?: boolean;
  /** 首页宽屏 3 列;版块目录页正文栏窄,最多 2 列 */
  maxColumns?: 2 | 3;
}

interface ProjectCardProps {
  item: SectionItem;
  href?: string;
  vault: VaultIndex;
  currentSection: SectionSlug;
  clampDesc: boolean;
}

function ProjectCard({ item, href, vault, currentSection, clampDesc }: ProjectCardProps): ReactElement {
  const chips = metaChips(item.meta);
  return (
    <li
      className={clsx(
        // 手机上图标在左、文字在右,卡片矮一些;sm 以上图标在上
        "group relative flex gap-4 rounded-2xl border border-border bg-background/70 p-4 backdrop-blur-sm transition duration-300 sm:flex-col sm:p-5",
        href && "hover:-translate-y-1 hover:border-hue-line hover:shadow-[0_12px_32px_-12px_var(--accent-glow)]",
      )}
    >
      <ItemIcon name={item.icon} fallback={item.title} />
      {href && (
        <ArrowUpRight
          aria-hidden
          className="absolute right-4 top-4 h-5 w-5 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-hue-ink sm:right-5 sm:top-5"
        />
      )}

      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:gap-4">
        <div className="flex flex-col gap-2 pr-6 sm:pr-0">
          <h3 className="text-lg font-semibold tracking-tight">
            {href ? (
              // 伸展链接:标题的 ::after 盖住整张卡片;描述里的链接由 .card-desc a 浮到上层,避免 <a> 嵌套
              <Link
                href={href}
                className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-hue"
              >
                {item.title}
              </Link>
            ) : (
              item.title
            )}
          </h3>
          {chips.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {chips.map((chip: string) => (
                <span
                  key={chip}
                  className="rounded-full bg-hue-soft px-2.5 py-0.5 text-xs text-hue-ink ring-1 ring-inset ring-hue-line"
                >
                  {chip}
                </span>
              ))}
            </div>
          )}
        </div>

        {item.desc && (
          <div
            className={clsx(
              "card-desc text-sm leading-relaxed text-muted",
              clampDesc && "line-clamp-3",
            )}
          >
            <Markdown vault={vault} currentSection={currentSection}>{item.desc}</Markdown>
          </div>
        )}
      </div>
    </li>
  );
}

export function ProjectCards({
  items,
  vault,
  currentSection,
  clampDesc = true,
  maxColumns = 3,
}: ProjectCardsProps): ReactElement {
  return (
    <ul className={clsx("grid grid-cols-1 gap-4 sm:grid-cols-2", maxColumns === 3 && "lg:grid-cols-3")}>
      {items.map((item) => {
        const resolved = item.link
          ? resolveWikiLink(item.link, { currentSection, vault, attachmentBase: "/_attachments" })
          : undefined;
        const href = resolved && resolved.kind !== "broken" ? resolved.url : undefined;
        return (
          <ProjectCard
            key={item.title}
            item={item}
            href={href}
            vault={vault}
            currentSection={currentSection}
            clampDesc={clampDesc}
          />
        );
      })}
    </ul>
  );
}
