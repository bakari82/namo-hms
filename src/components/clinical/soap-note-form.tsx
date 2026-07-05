"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { saveSoapNote } from "@/lib/actions/clinical";

type SoapNote = {
  subjective: string | null;
  objective: string | null;
  assessment: string | null;
  plan: string | null;
};

const FIELDS: { key: keyof SoapNote; label: string; placeholder: string }[] = [
  { key: "subjective", label: "Subjective", placeholder: "Patient-reported symptoms and history…" },
  { key: "objective", label: "Objective", placeholder: "Examination findings…" },
  { key: "assessment", label: "Assessment", placeholder: "Clinical impression…" },
  { key: "plan", label: "Plan", placeholder: "Treatment plan…" },
];

export function SoapNoteForm({
  visitId,
  initialNote,
  readOnly = false,
}: {
  visitId: string;
  initialNote: SoapNote | null;
  readOnly?: boolean;
}) {
  const [note, setNote] = useState<SoapNote>({
    subjective: initialNote?.subjective ?? "",
    objective: initialNote?.objective ?? "",
    assessment: initialNote?.assessment ?? "",
    plan: initialNote?.plan ?? "",
  });
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [isPending, startTransition] = useTransition();
  const dirtyRef = useRef(false);

  function save() {
    if (!dirtyRef.current) return;
    startTransition(async () => {
      await saveSoapNote(visitId, note);
      dirtyRef.current = false;
      setLastSavedAt(new Date());
    });
  }

  useEffect(() => {
    if (readOnly) return;
    const interval = setInterval(save, 30_000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [note, readOnly]);

  function updateField(key: keyof SoapNote, value: string) {
    dirtyRef.current = true;
    setNote((prev) => ({ ...prev, [key]: value }));
  }

  if (readOnly) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map(({ key, label }) => (
          <div key={key}>
            <p className="text-xs font-medium text-namo-neutral-mid">{label}</p>
            <p className="mt-0.5 whitespace-pre-wrap text-sm text-namo-neutral-dark">
              {note[key] || "—"}
            </p>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map(({ key, label, placeholder }) => (
          <div key={key} className="space-y-1.5">
            <Label htmlFor={key}>{label}</Label>
            <textarea
              id={key}
              value={note[key] ?? ""}
              onChange={(e) => updateField(key, e.target.value)}
              placeholder={placeholder}
              rows={4}
              className="w-full rounded-input border border-namo-border bg-namo-card px-3 py-2 text-sm outline-none focus:border-namo-secondary focus:ring-3 focus:ring-namo-secondary/20"
            />
          </div>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <Button type="button" variant="outline" size="sm" onClick={save} disabled={isPending}>
          {isPending ? "Saving…" : "Save Note"}
        </Button>
        {lastSavedAt && (
          <span className="text-xs text-namo-neutral-mid">
            Saved {lastSavedAt.toLocaleTimeString("en-KE", { hour: "2-digit", minute: "2-digit" })}
          </span>
        )}
      </div>
    </div>
  );
}
