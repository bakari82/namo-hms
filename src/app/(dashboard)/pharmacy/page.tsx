import type { Metadata } from "next";
import Link from "next/link";
import { PrescriptionStatusBadge } from "@/components/pharmacy/prescription-status-badge";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { listPrescriptionQueue } from "@/lib/actions/pharmacy";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Pharmacy — NAMO HMS" };

const PAGE_SIZE = 20;

export default async function PharmacyQueuePage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const params = await searchParams;
  const page = Number(params.page ?? "1") || 1;

  const { rows, count } = await listPrescriptionQueue({ page, pageSize: PAGE_SIZE });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-namo-neutral-dark">Prescriptions Queue</h1>
        <p className="text-sm text-namo-neutral-mid">{count} prescriptions awaiting dispensing</p>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-card border border-namo-border bg-namo-card p-10 text-center">
          <p className="text-sm text-namo-neutral-mid">No prescriptions awaiting dispensing.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-card border border-namo-border bg-namo-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-namo-border text-left text-xs text-namo-neutral-mid">
                <th className="px-4 py-2.5 font-medium">Patient</th>
                <th className="px-4 py-2.5 font-medium">Prescribed By</th>
                <th className="px-4 py-2.5 font-medium">Date</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-namo-border last:border-0 hover:bg-namo-surface">
                  <td className="p-0">
                    <Link href={`/pharmacy/${row.id}`} className="block px-4 py-2.5">
                      <p className="font-medium text-namo-neutral-dark">{row.patientName}</p>
                      <p className="text-xs text-namo-neutral-mid">{row.patientNumber}</p>
                    </Link>
                  </td>
                  <td className="p-0">
                    <Link href={`/pharmacy/${row.id}`} className="block px-4 py-2.5 text-namo-neutral-mid">
                      Dr. {row.doctorName}
                    </Link>
                  </td>
                  <td className="p-0">
                    <Link href={`/pharmacy/${row.id}`} className="block px-4 py-2.5 text-namo-neutral-mid">
                      {formatDateTime(row.prescription_date)}
                    </Link>
                  </td>
                  <td className="p-0">
                    <Link href={`/pharmacy/${row.id}`} className="block px-4 py-2.5">
                      <PrescriptionStatusBadge status={row.status} />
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
