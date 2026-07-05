import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/supabase/session";
import { getInvoiceDetail } from "@/lib/actions/billing";
import { InvoiceStatusBadge } from "@/components/billing/invoice-status-badge";
import { PaymentForm } from "@/components/billing/payment-form";
import { WaiveInvoiceButton } from "@/components/billing/waive-invoice-button";
import { PAYMENT_METHOD_LABELS } from "@/lib/constants";
import { formatDate, formatDateTime, formatKES } from "@/lib/utils";

export const metadata: Metadata = { title: "Invoice — NAMO HMS" };

export default async function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [detail, user] = await Promise.all([getInvoiceDetail(id), getSessionUser()]);

  if (!detail || !detail.patient) notFound();

  const { invoice, patient, items, payments } = detail;
  const canManage = user && ["super_admin", "billing_officer", "receptionist"].includes(user.role);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-mono text-xl font-bold text-namo-neutral-dark">{invoice.invoice_number}</h1>
          <p className="text-sm text-namo-neutral-mid">
            {patient.first_name} {patient.last_name} · {patient.patient_number} · {formatDate(invoice.invoice_date)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <InvoiceStatusBadge status={invoice.payment_status} />
          {canManage && invoice.payment_status !== "waived" && invoice.payment_status !== "paid" && (
            <WaiveInvoiceButton invoiceId={invoice.id} />
          )}
          {canManage && <PaymentForm invoiceId={invoice.id} balance={invoice.balance} />}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="overflow-hidden rounded-card border border-namo-border bg-namo-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-namo-border text-left text-xs text-namo-neutral-mid">
                  <th className="px-4 py-2.5 font-medium">Description</th>
                  <th className="px-4 py-2.5 font-medium">Qty</th>
                  <th className="px-4 py-2.5 font-medium">Unit Price</th>
                  <th className="px-4 py-2.5 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-b border-namo-border last:border-0">
                    <td className="px-4 py-2.5">
                      <p className="text-namo-neutral-dark">{item.description}</p>
                      <p className="text-xs capitalize text-namo-neutral-mid">{item.item_type}</p>
                    </td>
                    <td className="px-4 py-2.5 text-namo-neutral-mid">{item.quantity}</td>
                    <td className="px-4 py-2.5 text-namo-neutral-mid">{formatKES(item.unit_price)}</td>
                    <td className="px-4 py-2.5 text-right font-medium text-namo-neutral-dark">
                      {formatKES(item.total)}
                    </td>
                  </tr>
                ))}
                {items.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-namo-neutral-mid">
                      No line items on this invoice.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="rounded-card border border-namo-border bg-namo-card p-4">
            <h2 className="mb-3 text-sm font-semibold text-namo-neutral-dark">Payment History</h2>
            {payments.length === 0 ? (
              <p className="text-sm text-namo-neutral-mid">No payments recorded yet.</p>
            ) : (
              <ul className="space-y-2">
                {payments.map((payment) => (
                  <li
                    key={payment.id}
                    className="flex items-center justify-between rounded-input border border-namo-border px-3 py-2 text-sm"
                  >
                    <div>
                      <p className="font-medium text-namo-neutral-dark">{formatKES(payment.amount)}</p>
                      <p className="text-xs text-namo-neutral-mid">
                        {PAYMENT_METHOD_LABELS[payment.payment_method] ?? payment.payment_method} ·{" "}
                        {formatDateTime(payment.payment_date)}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-namo-neutral-mid">{payment.receipt_number}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-card border border-namo-border bg-namo-card p-4">
            <h2 className="mb-3 text-sm font-semibold text-namo-neutral-dark">Summary</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-namo-neutral-mid">Subtotal</dt>
                <dd className="text-namo-neutral-dark">{formatKES(invoice.subtotal)}</dd>
              </div>
              {invoice.discount > 0 && (
                <div className="flex justify-between">
                  <dt className="text-namo-neutral-mid">Discount</dt>
                  <dd className="text-namo-neutral-dark">-{formatKES(invoice.discount)}</dd>
                </div>
              )}
              {invoice.tax > 0 && (
                <div className="flex justify-between">
                  <dt className="text-namo-neutral-mid">Tax</dt>
                  <dd className="text-namo-neutral-dark">{formatKES(invoice.tax)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-namo-border pt-2 font-semibold">
                <dt className="text-namo-neutral-dark">Total</dt>
                <dd className="text-namo-neutral-dark">{formatKES(invoice.total)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-namo-neutral-mid">Paid</dt>
                <dd className="text-namo-accent">{formatKES(invoice.paid_amount)}</dd>
              </div>
              <div className="flex justify-between font-semibold">
                <dt className="text-namo-neutral-dark">Balance</dt>
                <dd className={invoice.balance > 0 ? "text-namo-danger" : "text-namo-neutral-dark"}>
                  {formatKES(invoice.balance)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
