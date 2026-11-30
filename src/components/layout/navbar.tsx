import { Bell, ClipboardList, Search } from "lucide-react";
import { Button } from "@/components/ui";
import { mainNav } from "@/config/nav";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { NavMenu } from "./nav-menu";
import { UserMenu } from "./user-menu";

/** Sticky 72px white navbar: logo · module menus · search, tasks, notifications, account. */
export function Navbar() {
  return (
    <header className="sticky top-0 z-40 h-navbar bg-surface shadow-navbar">
      <div className="mx-auto flex h-full items-center gap-4 px-4 lg:px-6">
        <MobileNav items={mainNav} />
        <Logo />
        <div className="ml-4 flex-1">
          <NavMenu items={mainNav} />
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Search">
            <Search className="size-5" strokeWidth={1.5} />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Pending tasks, 2" className="relative">
            <ClipboardList className="size-5" strokeWidth={1.5} />
            <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-accent-orange text-[10px] font-semibold text-white">
              2
            </span>
          </Button>
          <Button variant="ghost" size="icon" aria-label="Notifications">
            <Bell className="size-5" strokeWidth={1.5} />
          </Button>
          <div className="ml-2">
            <UserMenu />
          </div>
        </div>
      </div>
    </header>
  );
}
