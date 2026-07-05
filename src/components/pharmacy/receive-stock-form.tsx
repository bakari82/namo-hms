"use client";

import { useState, useTransition } from "react";
import { PackagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { receiveStock, type PharmacyActionState } from "@/lib/actions/pharmacy";

export function ReceiveStockForm({ medicineId, medicineName, unit }: { medicineId: string; medicineName: string; unit: string }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<PharmacyActionState>({});
  const [pending, startTransition] = useTransition();

  function handleAction(formData: FormData) {
    startTransition(async () => {
      const result = await receiveStock(medicineId, {}, formData);
      if (result.error) setState(result);
      else setOpen(false);
    });
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <PackagePlus className="h-3.5 w-3.5" />
        Receive
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Receive Stock</DialogTitle>
            <DialogDescription>{medicineName}</DialogDescription>
          </DialogHeader>
          <form action={handleAction} className="space-y-4">
            {state.error && <p className="text-sm text-namo-danger">{state.error}</p>}
            <div className="space-y-1.5">
              <Label htmlFor="quantity">Quantity ({unit}) *</Label>
              <Input id="quantity" name="quantity" type="number" step="0.01" min="0.01" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="notes">Notes</Label>
              <Input id="notes" name="notes" placeholder="e.g. Supplier delivery note no." />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? "Saving…" : "Receive Stock"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
