"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

export function WeekNav({ weekStart, weekEnd }: { weekStart: string; weekEnd: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function goToWeekStart(nextStart: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("week", nextStart);
    router.push(`${pathname}?${params.toString()}`);
  }

  function shiftWeek(days: number) {
    const d = new Date(`${weekStart}T00:00:00`);
    d.setDate(d.getDate() + days);
    goToWeekStart(d.toISOString().slice(0, 10));
  }

  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="icon-sm" onClick={() => shiftWeek(-7)}>
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <div className="min-w-52 text-center text-sm font-medium text-namo-neutral-dark">
        {formatDate(weekStart, { month: "short", day: "2-digit" })} –{" "}
        {formatDate(weekEnd, { month: "short", day: "2-digit" })}
      </div>
      <Button variant="outline" size="icon-sm" onClick={() => shiftWeek(7)}>
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
