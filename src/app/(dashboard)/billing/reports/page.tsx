import type { Metadata } from "next";
import { StatCard } from "@/components/dashboard/stat-card";
import { ChartCard } from "@/components/dashboard/chart-card";
import { ReportDateFilter } from "@/components/billing/report-date-filter";
import { RevenueBreakdownChart } from "@/components/charts/revenue-breakdown-chart";
import { PaymentMethodChart } from "@/components/charts/payment-method-chart";
import { getBillingSummary } from "@/lib/actions/billing";
import { PAYMENT_METHOD_LABELS } from "@/lib/constants";
import { formatDate, formatKES } from "@/lib/utils";

export const metadata: Metadata = { title: "Billing Reports — NAMO HMS" };

function defaultRange() {
  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - 29);
  return { from: from.toISOString().slice(0, 10), to: to.toISOString().slice(0, 10) };
}

export default async function BillingReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const params = await searchParams;
  const defaults = defaultRange();
  const from = params.from ?? defaults.from;
  const to = params.to ?? defaults.to;

  const summary = await getBillingSummary(from, to);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-namo-neutral-dark">Billing Reports</h1>
        <p className="text-sm text-namo-neutral-mid">
          {formatDate(from)} – {formatDate(to)}
        </p>
      </div>

      <ReportDateFilter from={from} to={to} />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          label="Revenue Collected"
          value={formatKES(summary.totalRevenue)}
          icon="Wallet"
          tone="accent"
        />
        <StatCard
          label="Outstanding Balance"
          value={formatKES(summary.totalOutstanding)}
          icon="AlertTriangle"
          tone="warning"
        />
        <StatCard label="Invoices Issued" value={String(summary.invoiceCount)} icon="FileSpreadsheet" tone="primary" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Daily Revenue" subtitle="Payments received per day">
          <RevenueBreakdownChart
            data={summary.byDay.map((d) => ({ category: formatDate(d.date), amount: d.amount }))}
          />
        </ChartCard>
        <ChartCard title="Revenue by Payment Method">
          <PaymentMethodChart
            data={summary.byPaymentMethod.map((m) => ({
              method: PAYMENT_METHOD_LABELS[m.method] ?? m.method,
              value: m.amount,
            }))}
          />
        </ChartCard>
      </div>
    </div>
  );
}
