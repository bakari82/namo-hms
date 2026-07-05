"use client";

import { useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateChiefComplaint } from "@/lib/actions/clinical";

export function ChiefComplaintField({
  visitId,
  initialValue,
  readOnly = false,
}: {
  visitId: string;
  initialValue: string | null;
  readOnly?: boolean;
}) {
  const [value, setValue] = useState(initialValue ?? "");
  const [, startTransition] = useTransition();

  if (readOnly) {
    return (
      <div>
        <p className="text-xs font-medium text-namo-neutral-mid">Chief Complaint</p>
        <p className="mt-0.5 text-sm text-namo-neutral-dark">{initialValue || "—"}</p>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <Label htmlFor="chief_complaint">Chief Complaint</Label>
      <Input
        id="chief_complaint"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={() =>
          startTransition(() => {
            updateChiefComplaint(visitId, value);
          })
        }
        placeholder="e.g. Fever and headache for 3 days"
      />
    </div>
  );
}
