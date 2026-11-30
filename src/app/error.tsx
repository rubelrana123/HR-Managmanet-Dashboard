"use client";

import { Button } from "@/components/ui";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-6 text-center">
      <p className="text-lg font-semibold text-ink">Something went wrong</p>
      <p className="max-w-md text-sm text-ink-muted">{error.message}</p>
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}
