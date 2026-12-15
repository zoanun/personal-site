/** 卡片 meta 写成「微信小游戏 · 2026.09 起」,按 · 拆成几个标签 */
export function metaChips(meta?: string): string[] {
  if (!meta) return [];
  return meta
    .split(/[·・|]/)
    .map((s: string) => s.trim())
    .filter(Boolean);
}
