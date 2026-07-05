import type { Metadata } from "next";
import { InvoiceFilters } from "@/components/billing/invoice-filters";
import { InvoiceTable } from "@/components/billing/invoice-table";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { listInvoices } from "@/lib/actions/billing";

export const metadata: Metadata = { title: "Billing — NAMO HMS" };

const PAGE_SIZE = 20;

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string; status?: string }>;
}) {
  const params = await searchParams;
  const page = Number(params.page ?? "1") || 1;

  const { rows, count } = await listInvoices({
    page,
    pageSize: PAGE_SIZE,
    query: params.q,
    status: params.status,
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-namo-neutral-dark">Invoices</h1>
        <p className="text-sm text-namo-neutral-mid">{count} invoices</p>
      </div>

      <InvoiceFilters />
      <InvoiceTable data={rows} />
      <PaginationBar page={page} pageSize={PAGE_SIZE} total={count} />
    </div>
  );
}
