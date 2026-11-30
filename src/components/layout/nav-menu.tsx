"use client";

import { ChevronDown, ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { NavItem } from "@/config/nav";
import { useClickOutside } from "@/hooks/use-click-outside";
import { cn } from "@/lib/utils";

const isActive = (item: NavItem, pathname: string): boolean =>
  item.href === pathname || (item.children?.some((c) => isActive(c, pathname)) ?? false);

/** Dropdown panel; items with children open a flyout to the right on hover/focus. */
function MenuPanel({ items, onNavigate, nested = false }: { items: NavItem[]; onNavigate: () => void; nested?: boolean }) {
  return (
    <ul
      role="menu"
      className={cn(
        "absolute z-50 min-w-52 rounded-sm bg-surface py-1.5 shadow-dropdown ring-1 ring-line",
        // Only leaf flyouts scroll — overflow on the top panel would clip its flyouts.
        nested ? "scrollbar-thin left-full top-0 ml-1 max-h-[70vh] overflow-y-auto" : "left-0 top-full mt-2",
      )}
    >
      {items.map((item) => (
        <li key={item.label} role="none" className="group/item relative">
          {item.children ? (
            <>
              <button
                role="menuitem"
                aria-haspopup="menu"
                className="flex w-full items-center justify-between gap-4 px-4 py-2 text-left text-sm font-medium text-ink-body hover:bg-primary-25 hover:text-primary"
              >
                {item.label}
                <ChevronRight className="size-4 text-ink-muted" />
              </button>
              <div className="invisible group-focus-within/item:visible group-hover/item:visible">
                <MenuPanel items={item.children} onNavigate={onNavigate} nested />
              </div>
            </>
          ) : (
            <Link
              role="menuitem"
              href={item.href ?? "#"}
              onClick={onNavigate}
              className="block whitespace-nowrap px-4 py-2 text-sm font-medium text-ink-body hover:bg-primary-25 hover:text-primary"
            >
              {item.label}
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Desktop top menu: click to open a module, nested flyouts inside. */
export function NavMenu({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const ref = useRef<HTMLElement>(null);
  const close = useCallback(() => setOpen(null), []);

  useClickOutside(ref, close, open !== null);
  useEffect(close, [pathname, close]);

  return (
    <nav ref={ref} aria-label="Main" className="hidden items-center gap-1 lg:flex">
      {items.map((item) => {
        const expanded = open === item.label;
        return (
          <div key={item.label} className="relative">
            <button
              aria-expanded={expanded}
              aria-haspopup="menu"
              onClick={() => setOpen(expanded ? null : item.label)}
              className={cn(
                "flex items-center gap-1 rounded-sm px-3 py-2 text-base text-ink-muted transition-colors hover:text-ink-strong",
                (expanded || isActive(item, pathname)) && "text-primary hover:text-primary",
              )}
            >
              {item.label}
              <ChevronDown className={cn("size-4 transition-transform", expanded && "rotate-180")} />
            </button>
            {expanded && item.children && <MenuPanel items={item.children} onNavigate={close} />}
          </div>
        );
      })}
    </nav>
  );
}
