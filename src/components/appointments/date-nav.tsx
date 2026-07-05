"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function DateNav({ date }: { date: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function goTo(nextDate: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("date", nextDate);
    router.push(`${pathname}?${params.toString()}`);
  }

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="icon-sm" onClick={() => goTo(addDays(date, -1))}>
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <div className="min-w-40 text-center text-sm font-medium text-namo-neutral-dark">
        {formatDate(date, { weekday: "short", year: "numeric", month: "short", day: "2-digit" })}
      </div>
      <Button variant="outline" size="icon-sm" onClick={() => goTo(addDays(date, 1))}>
        <ChevronRight className="h-4 w-4" />
      </Button>
      {date !== today && (
        <Button variant="outline" size="sm" onClick={() => goTo(today)}>
          Today
        </Button>
      )}
    </div>
  );
}
