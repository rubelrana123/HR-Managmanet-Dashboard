"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui";
import type { NavItem } from "@/config/nav";
import { cn } from "@/lib/utils";

function Branch({ item, depth }: { item: NavItem; depth: number }) {
  const [open, setOpen] = useState(false);
  const pad = { paddingLeft: 16 + depth * 14 };

  if (!item.children) {
    return (
      <Link href={item.href ?? "#"} style={pad} className="block py-2.5 pr-4 text-sm text-ink-body hover:bg-primary-25">
        {item.label}
      </Link>
    );
  }
  return (
    <div>
      <button
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        style={pad}
        className={cn(
          "flex w-full items-center justify-between py-2.5 pr-4 text-left text-sm hover:bg-primary-25",
          depth === 0 ? "font-medium text-ink-strong" : "text-ink-body",
        )}
      >
        {item.label}
        <ChevronDown className={cn("size-4 text-ink-muted transition-transform", open && "rotate-180")} />
      </button>
      {open && item.children.map((c) => <Branch key={c.label} item={c} depth={depth + 1} />)}
    </div>
  );
}

/** Hamburger + slide-in accordion menu for < lg screens. */
export function MobileNav({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="lg:hidden">
      <Button variant="ghost" size="icon" aria-label="Open menu" onClick={() => setOpen(true)}>
        <Menu className="size-5" strokeWidth={1.5} />
      </Button>
      {open && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-ink-strong/40" onClick={() => setOpen(false)} />
          <aside className="scrollbar-thin absolute inset-y-0 left-0 w-80 max-w-[85vw] overflow-y-auto bg-surface shadow-dropdown">
            <div className="flex h-navbar items-center justify-between border-b border-line px-4">
              <span className="text-lg font-semibold text-ink">Menu</span>
              <Button variant="ghost" size="icon" aria-label="Close menu" onClick={() => setOpen(false)}>
                <X className="size-5" strokeWidth={1.5} />
              </Button>
            </div>
            <nav aria-label="Mobile" className="py-2">
              {items.map((i) => (
                <Branch key={i.label} item={i} depth={0} />
              ))}
            </nav>
          </aside>
        </div>
      )}
    </div>
  );
}
