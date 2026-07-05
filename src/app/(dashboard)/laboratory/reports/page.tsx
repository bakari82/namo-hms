import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { LabPriorityBadge } from "@/components/laboratory/lab-priority-badge";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { listLabReports } from "@/lib/actions/laboratory";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Lab Reports — NAMO HMS" };

const PAGE_SIZE = 20;

export default async function LabReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const params = await searchParams;
  const page = Number(params.page ?? "1") || 1;

  const { rows, count } = await listLabReports({ page, pageSize: PAGE_SIZE, query: params.q });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-namo-neutral-dark">Lab Reports</h1>
        <p className="text-sm text-namo-neutral-mid">{count} completed requests</p>
      </div>

      <form className="relative max-w-xs" action="/laboratory/reports">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-namo-neutral-mid" />
        <Input name="q" defaultValue={params.q} placeholder="Search patient…" className="pl-8" />
      </form>

      {rows.length === 0 ? (
        <div className="rounded-card border border-namo-border bg-namo-card p-10 text-center">
          <p className="text-sm text-namo-neutral-mid">No completed lab requests found.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-card border border-namo-border bg-namo-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-namo-border text-left text-xs text-namo-neutral-mid">
                <th className="px-4 py-2.5 font-medium">Patient</th>
                <th className="px-4 py-2.5 font-medium">Requested By</th>
                <th className="px-4 py-2.5 font-medium">Priority</th>
                <th className="px-4 py-2.5 font-medium">Completed</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-namo-border last:border-0 hover:bg-namo-surface">
                  <td className="p-0">
                    <Link href={`/laboratory/${row.id}`} className="block px-4 py-2.5">
                      <p className="font-medium text-namo-neutral-dark">{row.patientName}</p>
                      <p className="text-xs text-namo-neutral-mid">{row.patientNumber}</p>
                    </Link>
                  </td>
                  <td className="p-0">
                    <Link href={`/laboratory/${row.id}`} className="block px-4 py-2.5 text-namo-neutral-mid">
                      Dr. {row.requestedByName}
                    </Link>
                  </td>
                  <td className="p-0">
                    <Link href={`/laboratory/${row.id}`} className="block px-4 py-2.5">
                      <LabPriorityBadge priority={row.priority} />
                    </Link>
                  </td>
                  <td className="p-0">
                    <Link href={`/laboratory/${row.id}`} className="block px-4 py-2.5 text-namo-neutral-mid">
                      {row.completed_at ? formatDateTime(row.completed_at) : "—"}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <PaginationBar page={page} pageSize={PAGE_SIZE} total={count} />
    </div>
  );
}
