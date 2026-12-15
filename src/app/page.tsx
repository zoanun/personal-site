import type { CSSProperties, ReactElement, ReactNode } from "react";
import { clsx } from "clsx";
import { ArrowRight } from "lucide-react";
import { ChevronDownLink } from "@/components/ChevronDownLink";
import { DeepLink } from "@/components/DeepLink";
import { Logo } from "@/components/Logo";
import { ProjectCards } from "@/components/ProjectCards";
import { SnapLink } from "@/components/SnapLink";
import { SnapScroller } from "@/components/SnapScroller";
import {
  loadHero,
  loadSection,
  type SectionContent,
  type SectionSlug,
} from "@/lib/content";
import { accentStyle, DEFAULT_HUES } from "@/lib/accent";
import { hasIndex, loadVault, type VaultIndex } from "@/lib/vault";
import { loadSections, type SectionMeta } from "@/lib/sections";

interface PageShellProps {
  id: string;
  hue?: number;
  next?: { href: string; label: string };
  children: ReactNode;
  showFooter?: boolean;
}

function PageShell({ id, hue, next, children, showFooter }: PageShellProps): ReactElement {
  return (
    <section
      id={id}
      className={clsx("snap-start min-h-[100dvh] flex flex-col pt-14 relative overflow-x-clip", hue !== undefined && "accent")}
      style={hue !== undefined ? accentStyle(hue) : undefined}
    >
      {hue !== undefined && <div className="section-glow" aria-hidden />}
      <div className="flex-1 flex items-center">
        <div className="mx-auto w-full max-w-6xl px-6 sm:px-8 lg:px-12 py-10">
          {children}
        </div>
      </div>
      {next ? (
        <div className="flex justify-center pb-6 sm:pb-8">
          <ChevronDownLink href={next.href} label={next.label} />
        </div>
      ) : showFooter ? (
        <div className="mx-auto w-full max-w-6xl px-6 sm:px-8 lg:px-12 pb-6">
          <hr className="border-border mb-4" />
          <footer className="text-xs text-muted">
            © {new Date().getFullYear()} 佐纳
          </footer>
        </div>
      ) : null}
    </section>
  );
}

interface SectionPanelProps {
  section: SectionContent;
  order: number;
  deepHref?: string;
  vault: VaultIndex;
  currentSection: SectionSlug;
}

function SectionPanel({ section, order, deepHref, vault, currentSection }: SectionPanelProps): ReactElement {
  const num = String(order).padStart(2, "0");
  return (
    <div className="rise" style={{ animationDelay: "0.1s" }}>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-4 flex items-center gap-3">
            <span className="rounded-full bg-hue px-2.5 py-0.5 font-mono text-xs font-semibold text-background">
              {num}
            </span>
            <span className="h-px w-12 bg-hue-line" aria-hidden />
            {section.items.length > 0 && (
              <span className="font-mono text-xs text-muted">{section.items.length} 项</span>
            )}
          </div>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            {section.heading}
          </h2>
        </div>
        {deepHref && <DeepLink href={deepHref} />}
      </div>

      {section.items.length > 0 ? (
        <ProjectCards items={section.items} vault={vault} currentSection={currentSection} />
      ) : (
        <p className="text-muted italic">{section.empty}</p>
      )}
    </div>
  );
}

/** 主标题渐变用前三个版块的主色,改了 card.md 的 hue 标题颜色跟着变 */
function heroGradientStyle(metas: SectionMeta[]): CSSProperties {
  const [a, b, c] = [0, 1, 2].map((i: number) => metas[i]?.hue ?? DEFAULT_HUES[i]);
  return { "--g1": String(a), "--g2": String(b), "--g3": String(c) } as CSSProperties;
}

interface HeroSectionTilesProps {
  metas: SectionMeta[];
  sections: SectionContent[];
}

function HeroSectionTiles({ metas, sections }: HeroSectionTilesProps): ReactElement {
  return (
    <div className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-3">
      {metas.map((meta: SectionMeta, i: number) => (
        <SnapLink
          key={meta.slug}
          targetId={meta.slug}
          className="accent group flex items-center justify-between gap-4 rounded-2xl border border-border bg-background/60 px-5 py-4 backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-hue-line hover:bg-hue-soft"
          style={accentStyle(meta.hue)}
        >
          <span className="flex items-center gap-3">
            <span className="h-2.5 w-2.5 rounded-full bg-hue" aria-hidden />
            <span className="flex flex-col">
              <span className="font-medium">{meta.nav}</span>
              <span className="font-mono text-xs text-muted">
                {String(meta.order).padStart(2, "0")} · {sections[i]?.items.length ?? 0} 项
              </span>
            </span>
          </span>
          <ArrowRight
            aria-hidden
            className="h-4 w-4 text-muted transition group-hover:translate-x-0.5 group-hover:text-hue-ink"
          />
        </SnapLink>
      ))}
    </div>
  );
}

export default async function Home(): Promise<ReactElement> {
  const sectionMetas = await loadSections();
  const sectionOrder: string[] = sectionMetas.map((s) => s.slug);
  const [hero, sections, indexFlags, vault] = await Promise.all([
    loadHero(),
    Promise.all(sectionOrder.map((slug: string) => loadSection(slug))),
    Promise.all(sectionOrder.map((slug: string) => hasIndex(slug))),
    loadVault(),
  ]);
  const snapIds: string[] = ["top", ...sectionOrder];
  const firstHeading = sections[0]?.heading ?? "";

  return (
    <>
      <SnapScroller ids={snapIds} />
      <div className="aurora" aria-hidden />
      <div className="grid-bg" aria-hidden />

      <PageShell
        id="top"
        next={
          sectionOrder[0]
            ? { href: `#${sectionOrder[0]}`, label: `向下:${firstHeading}` }
            : undefined
        }
        showFooter={sectionOrder.length === 0}
      >
        <header className="rise relative">
          <Logo
            strokeWidth={1.2}
            className="hidden sm:block pointer-events-none absolute -right-6 -top-10 h-72 w-72 lg:h-[22rem] lg:w-[22rem] text-foreground/[0.06]"
          />
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1 font-mono text-xs tracking-[0.2em] text-muted uppercase backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" aria-hidden />
            {hero.kicker}
          </div>
          <h1 className="mt-8 max-w-4xl text-4xl sm:text-6xl font-semibold tracking-tight leading-[1.2] text-balance">
            <span
              className="hero-gradient bg-clip-text text-transparent"
              style={heroGradientStyle(sectionMetas)}
            >
              {hero.headline}
            </span>
            <span className="caret" aria-hidden />
          </h1>
          <p className="mt-8 max-w-xl text-base sm:text-lg text-muted leading-relaxed">
            {hero.subtitle}
          </p>
          {sectionMetas.length > 0 && <HeroSectionTiles metas={sectionMetas} sections={sections} />}
        </header>
      </PageShell>

      {sections.map((section: SectionContent, i: number) => {
        const next = sections[i + 1];
        const nextSlug = sectionOrder[i + 1];
        return (
          <PageShell
            key={sectionOrder[i]}
            id={sectionOrder[i]}
            hue={sectionMetas[i].hue}
            next={next ? { href: `#${nextSlug}`, label: `向下:${next.heading}` } : undefined}
            showFooter={!next}
          >
            <SectionPanel
              section={section}
              order={sectionMetas[i].order}
              deepHref={indexFlags[i] ? `/${sectionOrder[i]}` : undefined}
              vault={vault}
              currentSection={sectionOrder[i]}
            />
          </PageShell>
        );
      })}
    </>
  );
}
