import { cn, initials } from "@/lib/utils";

interface AvatarProps {
  name: string;
  src?: string | null;
  size?: number;
  className?: string;
}

export function Avatar({ name, src, size = 32, className }: AvatarProps) {
  const style = { width: size, height: size, fontSize: size * 0.38 };
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element -- arbitrary backend-hosted URLs
    return <img src={src} alt={name} style={style} className={cn("rounded-full object-cover", className)} />;
  }
  return (
    <span
      style={style}
      aria-label={name}
      className={cn("inline-flex shrink-0 items-center justify-center rounded-full bg-primary-25 font-semibold text-primary", className)}
    >
      {initials(name)}
    </span>
  );
}
