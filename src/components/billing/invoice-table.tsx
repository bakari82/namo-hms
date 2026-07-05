"use client";

import Link from "next/link";
import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { InvoiceStatusBadge } from "@/components/billing/invoice-status-badge";
import { formatDate, formatKES } from "@/lib/utils";

export type InvoiceRowData = {
  id: string;
  invoice_number: string;
  invoice_date: string;
  total: number;
  paid_amount: number;
  balance: number;
  payment_status: string;
  patientName: string;
  patientNumber: string;
};

const columns: ColumnDef<InvoiceRowData>[] = [
  {
    accessorKey: "invoice_number",
    header: "Invoice No.",
    cell: ({ row }) => (
      <span className="font-mono text-xs text-namo-neutral-mid">{row.original.invoice_number}</span>
    ),
  },
  {
    id: "patient",
    header: "Patient",
    cell: ({ row }) => (
      <div>
        <p className="font-medium text-namo-neutral-dark">{row.original.patientName}</p>
        <p className="text-xs text-namo-neutral-mid">{row.original.patientNumber}</p>
      </div>
    ),
  },
  {
    accessorKey: "invoice_date",
    header: "Date",
    cell: ({ row }) => formatDate(row.original.invoice_date),
  },
  {
    accessorKey: "total",
    header: "Total",
    cell: ({ row }) => formatKES(row.original.total),
  },
  {
    accessorKey: "balance",
    header: "Balance",
    cell: ({ row }) => (
      <span className={row.original.balance > 0 ? "font-medium text-namo-danger" : "text-namo-neutral-mid"}>
        {formatKES(row.original.balance)}
      </span>
    ),
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => <InvoiceStatusBadge status={row.original.payment_status} />,
  },
];

export function InvoiceTable({ data }: { data: InvoiceRowData[] }) {
  const table = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel() });

  if (data.length === 0) {
    return (
      <div className="rounded-card border border-namo-border bg-namo-card p-10 text-center">
        <p className="text-sm text-namo-neutral-mid">No invoices match your filters.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-card border border-namo-border bg-namo-card">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}>
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.map((row) => (
            <TableRow key={row.id} className="cursor-pointer hover:bg-namo-surface">
              {row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id} className="p-0">
                  <Link href={`/billing/${row.original.id}`} className="block px-4 py-2.5">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </Link>
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
