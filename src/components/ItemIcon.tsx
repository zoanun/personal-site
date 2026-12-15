import type { ReactElement } from "react";
import {
  AppWindow,
  BookOpen,
  Bot,
  Clapperboard,
  Code,
  Coffee,
  Drama,
  Flower2,
  Gamepad2,
  Globe,
  Library,
  Lightbulb,
  Mic,
  Palette,
  Rocket,
  Smartphone,
  Sparkles,
  Swords,
  Terminal,
  Timer,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { clsx } from "clsx";

/**
 * card.md frontmatter `icons` 里能用的图标名。
 * 只收录用到的,保持打包体积小;要新图标在这里加一行(名字见 https://lucide.dev/icons)。
 */
const ICONS: Record<string, LucideIcon> = {
  AppWindow,
  BookOpen,
  Bot,
  Clapperboard,
  Code,
  Coffee,
  Drama,
  Flower2,
  Gamepad2,
  Globe,
  Library,
  Lightbulb,
  Mic,
  Palette,
  Rocket,
  Smartphone,
  Sparkles,
  Swords,
  Terminal,
  Timer,
  Users,
  Wrench,
};

interface ItemIconProps {
  name?: string;
  /** 没配图标或图标名写错时,显示标题首字 */
  fallback: string;
  size?: "md" | "lg";
  className?: string;
}

export function ItemIcon({ name, fallback, size = "md", className }: ItemIconProps): ReactElement {
  const Icon = name ? ICONS[name] : undefined;
  return (
    <span
      aria-hidden
      className={clsx(
        "inline-flex shrink-0 items-center justify-center rounded-xl bg-hue-soft text-hue-ink ring-1 ring-hue-line",
        size === "lg" ? "h-14 w-14" : "h-11 w-11",
        className,
      )}
    >
      {Icon ? (
        <Icon className={size === "lg" ? "h-7 w-7" : "h-5 w-5"} strokeWidth={1.8} />
      ) : (
        <span className={clsx("font-semibold", size === "lg" ? "text-xl" : "text-base")}>
          {Array.from(fallback)[0] ?? "·"}
        </span>
      )}
    </span>
  );
}
