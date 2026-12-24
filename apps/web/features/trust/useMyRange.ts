"use client";

import { useMemo } from "react";
import { parseDay } from "@/lib/demo/dates";
import { useDemo } from "@/lib/demo/store";
import { useToday } from "@/lib/demo/useToday";

/** the range I am here, from the main store, or the next week while it is not set */
export function useMyRange() {
  const today = useToday();
  const me = useDemo((s) => s.me);
  return useMemo(() => {
    if (!today) return null;
    const from = me.dateFrom ? parseDay(me.dateFrom) : new Date(today.getTime() + 2 * 86_400_000);
    const to = me.dateTo ? parseDay(me.dateTo) : new Date(from.getTime() + 6 * 86_400_000);
    return { from, to: to < from ? from : to };
  }, [me.dateFrom, me.dateTo, today]);
}
