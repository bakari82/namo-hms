"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveLabResult } from "@/lib/actions/laboratory";

export function LabResultForm({
  itemId,
  requestId,
  initialResult,
}: {
  itemId: string;
  requestId: string;
  initialResult: { result: string | null; unit: string | null; reference_range: string | null };
}) {
  const [result, setResult] = useState(initialResult.result ?? "");
  const [unit, setUnit] = useState(initialResult.unit ?? "");
  const [referenceRange, setReferenceRange] = useState(initialResult.reference_range ?? "");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit() {
    startTransition(async () => {
      const response = await saveLabResult(itemId, requestId, {
        result,
        unit,
        reference_range: referenceRange,
      });
      setError(response.error ?? null);
    });
  }

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <Input
        placeholder="Result *"
        value={result}
        onChange={(e) => setResult(e.target.value)}
        className="sm:col-span-2"
      />
      <Input placeholder="Unit" value={unit} onChange={(e) => setUnit(e.target.value)} />
      <Input
        placeholder="Reference range"
        value={referenceRange}
        onChange={(e) => setReferenceRange(e.target.value)}
      />
      <div className="col-span-2 flex items-center gap-2 sm:col-span-4">
        <Button size="sm" disabled={isPending || !result.trim()} onClick={handleSubmit}>
          {isPending ? "Saving…" : "Save Result"}
        </Button>
        {error && <p className="text-xs text-namo-danger">{error}</p>}
      </div>
    </div>
  );
}
