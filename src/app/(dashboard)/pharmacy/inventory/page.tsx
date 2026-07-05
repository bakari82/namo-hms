import type { Metadata } from "next";
import { Search, TriangleAlert } from "lucide-react";
import { Input } from "@/components/ui/input";
import { MedicineForm } from "@/components/pharmacy/medicine-form";
import { ReceiveStockForm } from "@/components/pharmacy/receive-stock-form";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { listMedicines } from "@/lib/actions/pharmacy";
import { cn, formatKES } from "@/lib/utils";

export const metadata: Metadata = { title: "Inventory — NAMO HMS" };

const PAGE_SIZE = 25;

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const params = await searchParams;
  const page = Number(params.page ?? "1") || 1;

  const { rows, count } = await listMedicines({ page, pageSize: PAGE_SIZE, query: params.q });
  const lowStockCount = rows.filter((m) => m.stock_quantity <= m.reorder_level).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-namo-neutral-dark">Inventory</h1>
          <p className="text-sm text-namo-neutral-mid">{count} medicines in formulary</p>
        </div>
        <MedicineForm />
      </div>

      {lowStockCount > 0 && (
        <div className="flex items-center gap-2 rounded-card border border-namo-warning/30 bg-namo-warning/5 px-4 py-2.5 text-sm text-namo-warning">
          <TriangleAlert className="h-4 w-4 shrink-0" />
          {lowStockCount} medicine{lowStockCount === 1 ? "" : "s"} on this page at or below reorder level.
        </div>
      )}

      <form className="relative max-w-xs" action="/pharmacy/inventory">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-namo-neutral-mid" />
        <Input name="q" defaultValue={params.q} placeholder="Search medicine…" className="pl-8" />
      </form>

      {rows.length === 0 ? (
        <div className="rounded-card border border-namo-border bg-namo-card p-10 text-center">
          <p className="text-sm text-namo-neutral-mid">No medicines match your search.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-card border border-namo-border bg-namo-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-namo-border text-left text-xs text-namo-neutral-mid">
                <th className="px-4 py-2.5 font-medium">Medicine</th>
                <th className="px-4 py-2.5 font-medium">Category</th>
                <th className="px-4 py-2.5 font-medium">Stock</th>
                <th className="px-4 py-2.5 font-medium">Price</th>
                <th className="px-4 py-2.5 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((medicine) => {
                const lowStock = medicine.stock_quantity <= medicine.reorder_level;
                return (
                  <tr key={medicine.id} className="border-b border-namo-border last:border-0">
                    <td className="px-4 py-2.5">
                      <p className="font-medium text-namo-neutral-dark">{medicine.name}</p>
                      {medicine.generic_name && (
                        <p className="text-xs text-namo-neutral-mid">{medicine.generic_name}</p>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-namo-neutral-mid">{medicine.category ?? "—"}</td>
                    <td className="px-4 py-2.5">
                      <span className={cn("font-medium", lowStock ? "text-namo-danger" : "text-namo-neutral-dark")}>
                        {medicine.stock_quantity} {medicine.unit}
                      </span>
                      {lowStock && <p className="text-xs text-namo-danger">Reorder level: {medicine.reorder_level}</p>}
                    </td>
                    <td className="px-4 py-2.5 text-namo-neutral-mid">{formatKES(medicine.selling_price)}</td>
                    <td className="px-4 py-2.5 text-right">
                      <ReceiveStockForm medicineId={medicine.id} medicineName={medicine.name} unit={medicine.unit} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <PaginationBar page={page} pageSize={PAGE_SIZE} total={count} />
    </div>
  );
}
