import type { Metadata } from "next";
import Link from "next/link";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { listPayments } from "@/lib/actions/billing";
import { PAYMENT_METHOD_LABELS } from "@/lib/constants";
import { formatDateTime, formatKES } from "@/lib/utils";

export const metadata: Metadata = { title: "Payments — NAMO HMS" };

const PAGE_SIZE = 20;

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const params = await searchParams;
  const page = Number(params.page ?? "1") || 1;

  const { rows, count } = await listPayments({ page, pageSize: PAGE_SIZE, query: params.q });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-namo-neutral-dark">Payments</h1>
        <p className="text-sm text-namo-neutral-mid">{count} payments recorded</p>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-card border border-namo-border bg-namo-card p-10 text-center">
          <p className="text-sm text-namo-neutral-mid">No payments recorded yet.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-card border border-namo-border bg-namo-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-namo-border text-left text-xs text-namo-neutral-mid">
                <th className="px-4 py-2.5 font-medium">Receipt No.</th>
                <th className="px-4 py-2.5 font-medium">Patient</th>
                <th className="px-4 py-2.5 font-medium">Invoice</th>
                <th className="px-4 py-2.5 font-medium">Method</th>
                <th className="px-4 py-2.5 font-medium">Date</th>
                <th className="px-4 py-2.5 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((payment) => (
                <tr key={payment.id} className="border-b border-namo-border last:border-0 hover:bg-namo-surface">
                  <td className="px-4 py-2.5">
                    <Link href={`/billing/${payment.invoice_id}`} className="font-mono text-xs text-namo-secondary">
                      {payment.receipt_number}
                    </Link>
                  </td>
                  <td className="px-4 py-2.5">
                    <p className="font-medium text-namo-neutral-dark">{payment.patientName}</p>
                    <p className="text-xs text-namo-neutral-mid">{payment.patientNumber}</p>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs text-namo-neutral-mid">{payment.invoiceNumber}</td>
                  <td className="px-4 py-2.5 text-namo-neutral-mid">
                    {PAYMENT_METHOD_LABELS[payment.payment_method] ?? payment.payment_method}
                  </td>
                  <td className="px-4 py-2.5 text-namo-neutral-mid">{formatDateTime(payment.payment_date)}</td>
                  <td className="px-4 py-2.5 text-right font-medium text-namo-neutral-dark">
                    {formatKES(payment.amount)}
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
