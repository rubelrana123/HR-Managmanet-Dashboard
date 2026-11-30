import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  icon?: ReactNode;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({ className, icon, error, ...props }, ref) => (
  <div className="w-full">
    <div className="relative">
      {icon && (
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-faint">{icon}</span>
      )}
      <input
        ref={ref}
        aria-invalid={!!error || undefined}
        className={cn(
          "h-10 w-full rounded-sm border border-line bg-surface px-3 text-sm text-ink-strong placeholder:text-ink-faint focus:border-primary focus:outline-none",
          icon && "pl-9",
          error && "border-danger",
          className,
        )}
        {...props}
      />
    </div>
    {error && <p className="mt-1 text-xs text-danger">{error}</p>}
  </div>
));
Input.displayName = "Input";
