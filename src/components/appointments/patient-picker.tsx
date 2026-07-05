"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { searchPatients } from "@/lib/actions/patients";
import { calculateAge } from "@/lib/utils";

type Patient = Awaited<ReturnType<typeof searchPatients>>[number];

export function PatientPicker({ error }: { error?: string }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Patient[]>([]);
  const [selected, setSelected] = useState<Patient | null>(null);
  const [, startTransition] = useTransition();

  useEffect(() => {
    const term = query.trim();
    if (!term) return;
    const handle = setTimeout(() => {
      startTransition(async () => {
        setResults(await searchPatients(term));
      });
    }, 300);
    return () => clearTimeout(handle);
  }, [query]);

  if (selected) {
    return (
      <div className="flex items-center justify-between rounded-input border border-namo-border bg-namo-surface px-3 py-2">
        <div>
          <p className="text-sm font-medium text-namo-neutral-dark">
            {selected.first_name} {selected.last_name}
          </p>
          <p className="font-mono text-xs text-namo-neutral-mid">{selected.patient_number}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setSelected(null);
            setQuery("");
          }}
          className="text-namo-neutral-mid hover:text-namo-danger"
        >
          <X className="h-4 w-4" />
        </button>
        <input type="hidden" name="patient_id" value={selected.id} />
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-namo-neutral-mid" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search patient by name, number, or phone…"
          className="pl-8"
        />
        <input type="hidden" name="patient_id" value="" />
      </div>
      {error && <p className="text-xs text-namo-danger">{error}</p>}

      {query.trim() && results.length > 0 && (
        <ul className="max-h-56 overflow-y-auto rounded-input border border-namo-border bg-namo-card">
          {results.map((patient) => (
            <li key={patient.id}>
              <button
                type="button"
                onClick={() => {
                  setSelected(patient);
                  setQuery("");
                }}
                className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-namo-surface"
              >
                <span>
                  {patient.first_name} {patient.last_name}
                </span>
                <span className="text-xs text-namo-neutral-mid">
                  {calculateAge(patient.date_of_birth)} yrs · {patient.patient_number}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {query.trim() && results.length === 0 && (
        <p className="text-xs text-namo-neutral-mid">
          No matches.{" "}
          <Link href="/patients/register" className="text-namo-primary underline">
            Register a new patient
          </Link>
          .
        </p>
      )}
    </div>
  );
}
