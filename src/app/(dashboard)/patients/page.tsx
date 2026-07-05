import type { Metadata } from "next";
import Link from "next/link";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PatientFilters } from "@/components/patients/patient-filters";
import { PatientTable } from "@/components/patients/patient-table";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { listPatients } from "@/lib/actions/patients";

export const metadata: Metadata = { title: "Patients — NAMO HMS" };

const PAGE_SIZE = 20;

export default async function PatientsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string; gender?: string }>;
}) {
  const params = await searchParams;
  const page = Number(params.page ?? "1") || 1;

  const { rows, count } = await listPatients({
    page,
    pageSize: PAGE_SIZE,
    query: params.q,
    gender: params.gender,
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-namo-neutral-dark">Patients</h1>
          <p className="text-sm text-namo-neutral-mid">{count} registered patients</p>
        </div>
        <Button render={<Link href="/patients/register" />}>
          <UserPlus className="h-4 w-4" />
          Register Patient
        </Button>
      </div>

      <PatientFilters />
      <PatientTable data={rows} />
      <PaginationBar page={page} pageSize={PAGE_SIZE} total={count} />
    </div>
  );
}
