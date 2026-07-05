import type { Metadata } from "next";
import Link from "next/link";
import { LabPriorityFilter } from "@/components/laboratory/lab-priority-filter";
import { LabPriorityBadge } from "@/components/laboratory/lab-priority-badge";
import { LabStatusBadge } from "@/components/laboratory/lab-status-badge";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { listPendingLabRequests } from "@/lib/actions/laboratory";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Laboratory — NAMO HMS" };

const PAGE_SIZE = 20;

export default async function LaboratoryQueuePage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; priority?: string }>;
}) {
  const params = await searchParams;
  const page = Number(params.page ?? "1") || 1;

  const { rows, count } = await listPendingLabRequests({ page, pageSize: PAGE_SIZE, priority: params.priority });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-namo-neutral-dark">Pending Lab Requests</h1>
        <p className="text-sm text-namo-neutral-mid">{count} requests awaiting processing</p>
      </div>

      <LabPriorityFilter />

      {rows.length === 0 ? (
        <div className="rounded-card border border-namo-border bg-namo-card p-10 text-center">
          <p className="text-sm text-namo-neutral-mid">No pending lab requests.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-card border border-namo-border bg-namo-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-namo-border text-left text-xs text-namo-neutral-mid">
                <th className="px-4 py-2.5 font-medium">Patient</th>
                <th className="px-4 py-2.5 font-medium">Requested By</th>
                <th className="px-4 py-2.5 font-medium">Priority</th>
                <th className="px-4 py-2.5 font-medium">Tests</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 font-medium">Requested</th>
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
                      {row.itemCounts.completed}/{row.itemCounts.total}
                    </Link>
                  </td>
                  <td className="p-0">
                    <Link href={`/laboratory/${row.id}`} className="block px-4 py-2.5">
                      <LabStatusBadge status={row.status} />
                    </Link>
                  </td>
                  <td className="p-0">
                    <Link href={`/laboratory/${row.id}`} className="block px-4 py-2.5 text-namo-neutral-mid">
                      {formatDateTime(row.requested_at)}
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
