import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { remark } from "remark";
import { visit } from "unist-util-visit";
import type { Root, Heading, RootContent, Paragraph, Emphasis } from "mdast";
import { toMarkdown } from "mdast-util-to-markdown";

export type SectionSlug = string;

export interface HeroContent {
  kicker: string;
  subtitle: string;
  headline: string;
}

export interface SectionItem {
  title: string;
  meta?: string;
  desc: string;
  /** 标题写成 `## [[目标|显示]]` 时,这里是 `目标|显示` 的原文,由页面用 vault 解析成整张卡片的链接 */
  link?: string;
  /** card.md frontmatter `icons` 里按标题配的图标名(lucide 图标名,如 Swords) */
  icon?: string;
}

export interface SectionContent {
  heading: string;
  empty: string;
  items: SectionItem[];
  /** 版块主色的色相(OKLCH hue,0–360),card.md frontmatter `hue` */
  hue?: number;
}

const HEADING_WIKI_LINK_RE = /^\[\[([^\]]+)\]\]$/;

/** `## [[防线]]` → { title: "防线", link: "防线" };`## [[LLM Wiki|知识库]]` → { title: "知识库", link: "LLM Wiki|知识库" } */
export function parseItemHeading(text: string): { title: string; link?: string } {
  const m = text.match(HEADING_WIKI_LINK_RE);
  if (!m) return { title: text };
  const raw = m[1].trim();
  const [target, ...display] = raw.split("|");
  const title = (display.length > 0 ? display.join("|") : target).trim();
  return { title, link: raw };
}

function readIcons(value: unknown): Record<string, string> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (typeof v === "string" && v.trim()) out[k.trim()] = v.trim();
  }
  return out;
}

function plainText(node: { children?: Array<{ type: string; value?: string; children?: Array<{ type: string; value?: string }> }> }): string {
  let out = "";
  visit(node as Root, (n) => {
    if ((n as { type: string }).type === "text") {
      out += (n as { value: string }).value;
    }
  });
  return out;
}

function isMetaParagraph(node: RootContent): string | null {
  if (node.type !== "paragraph") return null;
  const p = node as Paragraph;
  if (p.children.length !== 1) return null;
  const only = p.children[0];
  if (only.type !== "emphasis") return null;
  const em = only as Emphasis;
  const text = plainText(em).trim();
  return text || null;
}

function stringifyChildren(children: RootContent[]): string {
  if (children.length === 0) return "";
  return toMarkdown({ type: "root", children }).trimEnd();
}

export function parseSection(markdown: string): SectionContent {
  const { data, content } = matter(markdown);
  const tree = remark().parse(content) as Root;

  const icons = readIcons(data.icons);
  const items: SectionItem[] = [];
  let currentTitle: string | null = null;
  let currentChildren: RootContent[] = [];

  const flush = (): void => {
    if (currentTitle === null) return;
    let meta: string | undefined;
    let descChildren = currentChildren;
    if (descChildren.length > 0) {
      const detected = isMetaParagraph(descChildren[0]);
      if (detected !== null) {
        meta = detected;
        descChildren = descChildren.slice(1);
      }
    }
    const { title, link } = parseItemHeading(currentTitle);
    items.push({
      title,
      meta,
      desc: stringifyChildren(descChildren),
      link,
      icon: icons[title],
    });
    currentTitle = null;
    currentChildren = [];
  };

  for (const node of tree.children) {
    if (node.type === "heading" && (node as Heading).depth === 2) {
      flush();
      currentTitle = plainText(node as Heading).trim();
      currentChildren = [];
    } else if (currentTitle !== null) {
      currentChildren.push(node);
    }
  }
  flush();

  return {
    heading: String(data.heading ?? ""),
    empty: String(data.empty ?? ""),
    items,
    hue: typeof data.hue === "number" ? data.hue : undefined,
  };
}

export function parseHero(markdown: string): HeroContent {
  const { data, content } = matter(markdown);
  const tree = remark().parse(content) as Root;
  let headline = "";
  visit(tree, "heading", (node: Heading) => {
    if (node.depth === 1 && !headline) {
      headline = plainText(node).trim();
    }
  });
  return {
    kicker: String(data.kicker ?? ""),
    subtitle: String(data.subtitle ?? ""),
    headline,
  };
}

const CONTENT_ROOT = path.join(process.cwd(), "content");

export async function loadHero(): Promise<HeroContent> {
  const md = await fs.readFile(path.join(CONTENT_ROOT, "hero.md"), "utf8");
  return parseHero(md);
}

export async function loadSection(slug: SectionSlug): Promise<SectionContent> {
  const md = await fs.readFile(path.join(CONTENT_ROOT, slug, "card.md"), "utf8");
  return parseSection(md);
}
