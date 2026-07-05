"use client";

import { useState, useTransition } from "react";
import { Plus } from "lucide-react";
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
import { createMedicine, type PharmacyActionState } from "@/lib/actions/pharmacy";

export function MedicineForm() {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<PharmacyActionState>({});
  const [pending, startTransition] = useTransition();
  const errors = state.fieldErrors ?? {};

  function handleAction(formData: FormData) {
    startTransition(async () => {
      const result = await createMedicine({}, formData);
      if (result.error) setState(result);
      else setOpen(false);
    });
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" />
        Add Medicine
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Medicine</DialogTitle>
            <DialogDescription>Add a new item to the pharmacy formulary.</DialogDescription>
          </DialogHeader>
          <form action={handleAction} className="space-y-3">
            {state.error && <p className="text-sm text-namo-danger">{state.error}</p>}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="name">Name *</Label>
                <Input id="name" name="name" required />
                {errors.name && <p className="text-xs text-namo-danger">{errors.name}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="generic_name">Generic Name</Label>
                <Input id="generic_name" name="generic_name" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="category">Category</Label>
                <Input id="category" name="category" placeholder="e.g. Antibiotic" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="unit">Unit *</Label>
                <Input id="unit" name="unit" placeholder="Tablet, ml, vial…" required />
                {errors.unit && <p className="text-xs text-namo-danger">{errors.unit}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="stock_quantity">Opening Stock</Label>
                <Input id="stock_quantity" name="stock_quantity" type="number" step="0.01" defaultValue="0" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reorder_level">Reorder Level</Label>
                <Input id="reorder_level" name="reorder_level" type="number" step="0.01" defaultValue="10" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="buying_price">Buying Price</Label>
                <Input id="buying_price" name="buying_price" type="number" step="0.01" defaultValue="0" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="selling_price">Selling Price</Label>
                <Input id="selling_price" name="selling_price" type="number" step="0.01" defaultValue="0" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="expiry_date">Expiry Date</Label>
                <Input id="expiry_date" name="expiry_date" type="date" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="supplier">Supplier</Label>
                <Input id="supplier" name="supplier" />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? "Saving…" : "Add Medicine"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
