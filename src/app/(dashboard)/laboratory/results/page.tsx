import type { Metadata } from "next";
import Link from "next/link";
import { LabPriorityBadge } from "@/components/laboratory/lab-priority-badge";
import { LabResultForm } from "@/components/laboratory/lab-result-form";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { listPendingLabItems } from "@/lib/actions/laboratory";

export const metadata: Metadata = { title: "Results Entry — NAMO HMS" };

const PAGE_SIZE = 15;

export default async function ResultsEntryPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const params = await searchParams;
  const page = Number(params.page ?? "1") || 1;

  const { rows, count } = await listPendingLabItems({ page, pageSize: PAGE_SIZE });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-namo-neutral-dark">Results Entry</h1>
        <p className="text-sm text-namo-neutral-mid">{count} individual tests awaiting results</p>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-card border border-namo-border bg-namo-card p-10 text-center">
          <p className="text-sm text-namo-neutral-mid">No tests awaiting results.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((item) => (
            <div key={item.id} className="rounded-card border border-namo-border bg-namo-card p-4">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <Link href={`/laboratory/${item.lab_request_id}`} className="font-medium text-namo-neutral-dark hover:underline">
                    {item.test?.name ?? "Unknown test"}
                  </Link>
                  <p className="text-xs text-namo-neutral-mid">
                    {item.patientName} · {item.patientNumber}
                  </p>
                </div>
                <LabPriorityBadge priority={item.priority} />
              </div>
              <LabResultForm
                itemId={item.id}
                requestId={item.lab_request_id}
                initialResult={{ result: null, unit: null, reference_range: null }}
              />
            </div>
          ))}
        </div>
      )}

      <PaginationBar page={page} pageSize={PAGE_SIZE} total={count} />
    </div>
  );
}
