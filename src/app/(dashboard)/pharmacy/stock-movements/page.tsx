import type { Metadata } from "next";
import { cn } from "@/lib/utils";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { listStockMovements } from "@/lib/actions/pharmacy";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Stock Movements — NAMO HMS" };

const PAGE_SIZE = 30;

const MOVEMENT_STYLES: Record<string, string> = {
  received: "text-namo-accent",
  dispensed: "text-namo-danger",
  adjusted: "text-namo-warning",
  expired: "text-namo-danger",
  returned: "text-namo-secondary",
};

const MOVEMENT_LABELS: Record<string, string> = {
  received: "Received",
  dispensed: "Dispensed",
  adjusted: "Adjusted",
  expired: "Expired",
  returned: "Returned",
};

export default async function StockMovementsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const params = await searchParams;
  const page = Number(params.page ?? "1") || 1;

  const { rows, count } = await listStockMovements({ page, pageSize: PAGE_SIZE });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-namo-neutral-dark">Stock Movements</h1>
        <p className="text-sm text-namo-neutral-mid">{count} movements recorded</p>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-card border border-namo-border bg-namo-card p-10 text-center">
          <p className="text-sm text-namo-neutral-mid">No stock movements recorded yet.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-card border border-namo-border bg-namo-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-namo-border text-left text-xs text-namo-neutral-mid">
                <th className="px-4 py-2.5 font-medium">Medicine</th>
                <th className="px-4 py-2.5 font-medium">Type</th>
                <th className="px-4 py-2.5 font-medium">Quantity</th>
                <th className="px-4 py-2.5 font-medium">Notes</th>
                <th className="px-4 py-2.5 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((movement) => (
                <tr key={movement.id} className="border-b border-namo-border last:border-0">
                  <td className="px-4 py-2.5 font-medium text-namo-neutral-dark">{movement.medicineName}</td>
                  <td className={cn("px-4 py-2.5 font-medium", MOVEMENT_STYLES[movement.movement_type])}>
                    {MOVEMENT_LABELS[movement.movement_type] ?? movement.movement_type}
                  </td>
                  <td className="px-4 py-2.5 text-namo-neutral-mid">
                    {movement.quantity} {movement.unit}
                  </td>
                  <td className="px-4 py-2.5 text-namo-neutral-mid">{movement.notes ?? "—"}</td>
                  <td className="px-4 py-2.5 text-namo-neutral-mid">{formatDateTime(movement.created_at)}</td>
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
