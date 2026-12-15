import Link from "next/link";
import type { ReactElement } from "react";
import { ArrowRight } from "lucide-react";

interface DeepLinkProps {
  href: string;
}

export function DeepLink({ href }: DeepLinkProps): ReactElement {
  return (
    <Link
      href={href}
      className="group inline-flex w-fit items-center gap-2 rounded-full border border-hue-line bg-hue-soft px-4 py-2 text-sm font-medium text-hue-ink transition hover:bg-hue hover:text-background"
    >
      <span>查看全部</span>
      <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
