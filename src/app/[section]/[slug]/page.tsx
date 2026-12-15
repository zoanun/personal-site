import { notFound } from "next/navigation";
import type { ReactElement } from "react";
import type { Metadata } from "next";
import { NoteShell } from "@/components/NoteShell";
import { NoteRenderer } from "@/components/NoteRenderer";
import { Backlinks } from "@/components/Backlinks";
import { loadVault, loadNoteBody } from "@/lib/vault";
import { loadSection } from "@/lib/content";
import { getSectionMeta, isKnownSection } from "@/lib/sections";
import { metaChips } from "@/lib/chips";
import { resolveWikiLink } from "@/lib/remark-wiki-link";

export async function generateStaticParams(): Promise<Array<{ section: string; slug: string }>> {
  const vault = await loadVault();
  return [...vault.byKey.values()].map((n) => ({
    section: n.section,
    slug: n.slug,
  }));
}

interface PageProps {
  params: Promise<{ section: string; slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { section, slug } = await params;
  if (!(await isKnownSection(section))) return {};
  const note = await loadNoteBody(section, slug);
  if (!note) return {};
  return { title: `${note.ref.title} — 佐纳` };
}

export default async function NotePage({ params }: PageProps): Promise<ReactElement> {
  const { section, slug } = await params;
  if (!(await isKnownSection(section)) || slug === "INDEX" || slug === "card") notFound();

  const note = await loadNoteBody(section, slug);
  if (!note) notFound();

  const card = await loadSection(section);
  const vault = await loadVault();
  const incoming = vault.backlinks.get(`${section}/${slug}`) ?? [];
  const meta = await getSectionMeta(section);

  // 首页卡片标题链到这篇笔记时,详情页沿用那张卡片的图标和标签
  const ownUrl = `/${section}/${slug}`;
  const cardItem = card.items.find(
    (item) =>
      item.link !== undefined &&
      resolveWikiLink(item.link, { currentSection: section, vault, attachmentBase: "/_attachments" }).url === ownUrl,
  );

  return (
    <NoteShell
      section={section}
      sectionHeading={card.heading}
      hue={meta?.hue ?? 0}
      noteTitle={note.ref.title}
      card={
        cardItem
          ? { icon: cardItem.icon, title: cardItem.title, chips: metaChips(cardItem.meta) }
          : undefined
      }
      backlinks={<Backlinks links={incoming} />}
    >
      <NoteRenderer body={note.body} currentSection={section} vault={vault} />
    </NoteShell>
  );
}
