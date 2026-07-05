"use client";

import Link from "next/link";
import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BloodGroupBadge } from "@/components/patients/blood-group-badge";
import { calculateAge, formatDate } from "@/lib/utils";

export type PatientRowData = {
  id: string;
  patient_number: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  date_of_birth: string;
  gender: string;
  blood_group: string | null;
  registration_date: string;
};

const columns: ColumnDef<PatientRowData>[] = [
  {
    accessorKey: "patient_number",
    header: "Patient No.",
    cell: ({ row }) => (
      <span className="font-mono text-xs text-namo-neutral-mid">{row.original.patient_number}</span>
    ),
  },
  {
    id: "name",
    header: "Name",
    cell: ({ row }) => (
      <span className="font-medium text-namo-neutral-dark">
        {row.original.first_name} {row.original.last_name}
      </span>
    ),
  },
  {
    id: "age_gender",
    header: "Age / Gender",
    cell: ({ row }) => (
      <span className="text-namo-neutral-mid">
        {calculateAge(row.original.date_of_birth)} yrs · {row.original.gender}
      </span>
    ),
  },
  {
    accessorKey: "phone",
    header: "Phone",
    cell: ({ row }) => row.original.phone ?? <span className="text-namo-neutral-mid">—</span>,
  },
  {
    id: "blood_group",
    header: "Blood Group",
    cell: ({ row }) => <BloodGroupBadge bloodGroup={row.original.blood_group} />,
  },
  {
    accessorKey: "registration_date",
    header: "Registered",
    cell: ({ row }) => formatDate(row.original.registration_date),
  },
];

export function PatientTable({ data }: { data: PatientRowData[] }) {
  const table = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel() });

  if (data.length === 0) {
    return (
      <div className="rounded-card border border-namo-border bg-namo-card p-10 text-center">
        <p className="text-sm text-namo-neutral-mid">No patients match your filters.</p>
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
                  <Link href={`/patients/${row.original.id}`} className="block px-4 py-2.5">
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
