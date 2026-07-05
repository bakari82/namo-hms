"use client";

import { useMemo, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createLabRequest, type listLabTests } from "@/lib/actions/clinical";

type LabTest = Awaited<ReturnType<typeof listLabTests>>[number];

type ExistingLabRequest = {
  id: string;
  status: string;
  priority: string;
  items: { id: string; result: string | null; test: { name: string } | null }[];
};

export function LabRequestPanel({
  visitId,
  patientId,
  tests,
  existingRequests,
  readOnly = false,
}: {
  visitId: string;
  patientId: string;
  tests: LabTest[];
  existingRequests: ExistingLabRequest[];
  readOnly?: boolean;
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [priority, setPriority] = useState("routine");
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  const grouped = useMemo(() => {
    const map = new Map<string, LabTest[]>();
    for (const test of tests) {
      const list = map.get(test.category) ?? [];
      list.push(test);
      map.set(test.category, list);
    }
    return [...map.entries()];
  }, [tests]);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleSubmit() {
    startTransition(async () => {
      const result = await createLabRequest(visitId, patientId, {
        test_ids: [...selected],
        priority,
      });
      setMessage(result.error ?? result.success ?? null);
      if (!result.error) setSelected(new Set());
    });
  }

  return (
    <div className="space-y-4">
      {existingRequests.map((request) => (
        <div key={request.id} className="rounded-input border border-namo-border bg-namo-surface p-3">
          <p className="mb-1.5 text-xs font-medium text-namo-neutral-mid">
            Requested this visit · {request.priority} · {request.status}
          </p>
          <ul className="space-y-1 text-sm">
            {request.items.map((item) => (
              <li key={item.id} className="flex items-center justify-between">
                <span>{item.test?.name ?? "Unknown test"}</span>
                <span className="text-xs text-namo-neutral-mid">{item.result ?? "Pending"}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {readOnly && existingRequests.length === 0 && (
        <p className="text-sm text-namo-neutral-mid">No lab tests requested.</p>
      )}

      {!readOnly && (
        <>
          <div className="max-h-64 space-y-3 overflow-y-auto rounded-input border border-namo-border p-3">
            {grouped.map(([category, categoryTests]) => (
              <div key={category}>
                <p className="mb-1 text-xs font-semibold text-namo-neutral-mid">{category}</p>
                <div className="space-y-1">
                  {categoryTests.map((test) => (
                    <label key={test.id} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={selected.has(test.id)}
                        onChange={() => toggle(test.id)}
                        className="h-4 w-4 rounded border-namo-border"
                      />
                      {test.name}
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="space-y-1">
              <Label htmlFor="priority" className="text-xs">
                Priority
              </Label>
              <Select value={priority} onValueChange={(v) => v && setPriority(v)}>
                <SelectTrigger id="priority" className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="routine">Routine</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                  <SelectItem value="stat">STAT</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              size="sm"
              className="self-end"
              onClick={handleSubmit}
              disabled={isPending || selected.size === 0}
            >
              {isPending ? "Sending…" : `Send Request (${selected.size})`}
            </Button>
          </div>
          {message && <p className="text-xs text-namo-neutral-mid">{message}</p>}
        </>
      )}
    </div>
  );
}
