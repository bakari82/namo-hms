"use client";

import { useMemo, useState, useTransition } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ICD10_CODES } from "@/lib/reference/icd10";
import { addDiagnosis, removeDiagnosis } from "@/lib/actions/clinical";
import type { DiagnosisRow } from "@/types/database";

export function DiagnosisPicker({
  visitId,
  diagnoses,
  readOnly = false,
}: {
  visitId: string;
  diagnoses: DiagnosisRow[];
  readOnly?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [isPending, startTransition] = useTransition();

  const matches = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return [];
    return ICD10_CODES.filter(
      (entry) => entry.code.toLowerCase().includes(term) || entry.description.toLowerCase().includes(term),
    ).slice(0, 8);
  }, [query]);

  function handleAdd(code: string, description: string) {
    startTransition(async () => {
      await addDiagnosis(visitId, code, description, diagnoses.length === 0);
      setQuery("");
    });
  }

  function handleRemove(id: string) {
    startTransition(async () => {
      await removeDiagnosis(id, visitId);
    });
  }

  return (
    <div className="space-y-3">
      {diagnoses.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {diagnoses.map((d) => (
            <Badge key={d.id} variant={d.is_primary ? "default" : "outline"} className="gap-1">
              {d.icd10_code} — {d.description}
              {!readOnly && (
                <button type="button" onClick={() => handleRemove(d.id)} disabled={isPending}>
                  <X className="h-3 w-3" />
                </button>
              )}
            </Badge>
          ))}
        </div>
      ) : (
        readOnly && <p className="text-sm text-namo-neutral-mid">No diagnosis recorded.</p>
      )}

      {!readOnly && (
        <>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-namo-neutral-mid" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ICD-10 code or description…"
              className="pl-8"
            />
          </div>

          {matches.length > 0 && (
            <ul className="overflow-hidden rounded-input border border-namo-border bg-namo-card">
              {matches.map((entry) => (
                <li key={entry.code}>
                  <button
                    type="button"
                    onClick={() => handleAdd(entry.code, entry.description)}
                    disabled={isPending}
                    className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-namo-surface"
                  >
                    <span>{entry.description}</span>
                    <span className="font-mono text-xs text-namo-neutral-mid">{entry.code}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
