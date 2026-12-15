"use client";

import type { CSSProperties, MouseEvent, ReactElement, ReactNode } from "react";
import { snapToId } from "@/lib/snapScroll";

interface SnapLinkProps {
  /** 目标版块的 id(不带 #) */
  targetId: string;
  className?: string;
  style?: CSSProperties;
  ariaLabel?: string;
  children: ReactNode;
}

/** 首页内跳到某一屏:用和滚轮一致的缓动动画,而不是浏览器默认的锚点瞬移 */
export function SnapLink({ targetId, className, style, ariaLabel, children }: SnapLinkProps): ReactElement {
  const handleClick = (e: MouseEvent<HTMLAnchorElement>): void => {
    e.preventDefault();
    snapToId(targetId);
  };
  return (
    <a href={`#${targetId}`} onClick={handleClick} className={className} style={style} aria-label={ariaLabel}>
      {children}
    </a>
  );
}
