"use client";

import { useState } from "react";
import { toApiDate } from "@/lib/utils";

/** From/to (YYYY-MM-DD) state, defaulting to the 1st of this month → today. */
export function useDateRange(initial?: { fromDate: string; toDate: string }) {
  const [range, setRange] = useState(() => {
    if (initial) return initial;
    const today = new Date();
    return { fromDate: toApiDate(new Date(today.getFullYear(), today.getMonth(), 1)), toDate: toApiDate(today) };
  });
  return [range, setRange] as const;
}
