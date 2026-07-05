"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { calculateAge } from "@/lib/utils";
import { searchPatients } from "@/lib/actions/patients";

type Result = Awaited<ReturnType<typeof searchPatients>>[number];

export function PatientSearchResults() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const term = query.trim();
    if (!term) return;

    const handle = setTimeout(() => {
      startTransition(async () => {
        const rows = await searchPatients(term);
        setResults(rows);
      });
    }, 300);
    return () => clearTimeout(handle);
  }, [query]);

  const visibleResults = query.trim() ? results : [];

  return (
    <div className="space-y-4">
      <div className="relative max-w-lg">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-namo-neutral-mid" />
        <Input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, patient number, phone, or national ID…"
          className="pl-9"
        />
      </div>

      {query.trim() && (
        <div className="overflow-hidden rounded-card border border-namo-border bg-namo-card">
          {isPending && visibleResults.length === 0 && (
            <p className="p-4 text-sm text-namo-neutral-mid">Searching…</p>
          )}
          {!isPending && visibleResults.length === 0 && (
            <p className="p-4 text-sm text-namo-neutral-mid">No patients found for &quot;{query}&quot;.</p>
          )}
          <ul className="divide-y divide-namo-border">
            {visibleResults.map((patient) => (
              <li key={patient.id}>
                <Link
                  href={`/patients/${patient.id}`}
                  className="flex items-center justify-between px-4 py-3 hover:bg-namo-surface"
                >
                  <div>
                    <p className="text-sm font-medium text-namo-neutral-dark">
                      {patient.first_name} {patient.last_name}
                    </p>
                    <p className="font-mono text-xs text-namo-neutral-mid">
                      {patient.patient_number} · {calculateAge(patient.date_of_birth)} yrs ·{" "}
                      {patient.gender} {patient.phone ? `· ${patient.phone}` : ""}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
