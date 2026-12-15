import type { CSSProperties } from "react";

/** 没在 card.md 里写 `hue` 的版块,按顺序取这些色相(OKLCH hue):橙、紫、绿、蓝、玫红 */
export const DEFAULT_HUES: readonly number[] = [45, 295, 160, 235, 350];

export function resolveHue(hue: number | undefined, index: number): number {
  if (typeof hue === "number" && Number.isFinite(hue)) return ((hue % 360) + 360) % 360;
  return DEFAULT_HUES[index % DEFAULT_HUES.length];
}

/**
 * 给元素设置版块色相。配合 globals.css 的 `.accent` 类使用:
 * `.accent` 会基于 `--hue` 算出 hue / hue-ink / hue-soft / hue-line 四个颜色令牌。
 */
export function accentStyle(hue: number): CSSProperties {
  return { "--hue": String(hue) } as CSSProperties;
}
