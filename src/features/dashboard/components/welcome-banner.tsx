import { Bookmark, Heart, LayoutGrid, Sun } from "lucide-react";

const shortcuts = [
  { icon: LayoutGrid, label: "Apps" },
  { icon: Sun, label: "Today" },
  { icon: Bookmark, label: "Saved" },
  { icon: Heart, label: "Favourites" },
];

/** 120px gradient banner; KPI cards overlap its bottom 60px. */
export function WelcomeBanner({ name = "Admin" }: { name?: string }) {
  return (
    <div className="h-banner bg-gradient-to-r from-banner-start to-banner-end">
      <div className="flex h-[60px] items-center justify-between px-4 pt-4 lg:px-6">
        <div className="text-on-banner">
          <h1 className="text-xl font-bold leading-7">Welcome Back</h1>
          <p className="text-sm font-medium opacity-90">Hey {name}! Wishing you a day filled with joy!</p>
        </div>
        <div className="hidden gap-2 sm:flex">
          {shortcuts.map(({ icon: Icon, label }) => (
            <button
              key={label}
              aria-label={label}
              className="flex size-9 items-center justify-center rounded-sm bg-white/15 text-on-banner transition-colors hover:bg-white/25"
            >
              <Icon className="size-5" strokeWidth={1.5} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
