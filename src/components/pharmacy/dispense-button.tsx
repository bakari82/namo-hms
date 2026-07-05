"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { PackageCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { dispensePrescription } from "@/lib/actions/pharmacy";

export function DispenseButton({ prescriptionId }: { prescriptionId: string }) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <PackageCheck className="h-4 w-4" />
        Dispense
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Dispense this prescription?</DialogTitle>
            <DialogDescription>
              This deducts every item from stock and marks the prescription as dispensed.
            </DialogDescription>
          </DialogHeader>
          {error && <p className="text-sm text-namo-danger">{error}</p>}
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={isPending}
              onClick={() =>
                startTransition(async () => {
                  const result = await dispensePrescription(prescriptionId);
                  if (result.error) setError(result.error);
                  else {
                    setOpen(false);
                    router.push("/pharmacy");
                  }
                })
              }
            >
              {isPending ? "Dispensing…" : "Confirm Dispense"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
