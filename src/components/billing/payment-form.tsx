"use client";

import { useState, useTransition } from "react";
import { CreditCard } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { recordPayment, type BillingActionState } from "@/lib/actions/billing";
import { PAYMENT_METHOD_LABELS } from "@/lib/constants";
import { formatKES } from "@/lib/utils";

export function PaymentForm({ invoiceId, balance }: { invoiceId: string; balance: number }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<BillingActionState>({});
  const [pending, startTransition] = useTransition();
  const [method, setMethod] = useState("cash");

  function handleAction(formData: FormData) {
    startTransition(async () => {
      const result = await recordPayment(invoiceId, {}, formData);
      if (result.error) setState(result);
      else setOpen(false);
    });
  }

  if (balance <= 0) return null;

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <CreditCard className="h-4 w-4" />
        Record Payment
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
            <DialogDescription>Outstanding balance: {formatKES(balance)}</DialogDescription>
          </DialogHeader>
          <form action={handleAction} className="space-y-4">
            {state.error && (
              <div className="rounded-card border border-namo-danger/30 bg-namo-danger/5 px-3 py-2 text-sm text-namo-danger">
                {state.error}
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="amount">Amount *</Label>
              <Input
                id="amount"
                name="amount"
                type="number"
                step="0.01"
                min="0.01"
                max={balance}
                defaultValue={balance}
                required
              />
              {state.fieldErrors?.amount && (
                <p className="text-xs text-namo-danger">{state.fieldErrors.amount}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="payment_method">Payment Method *</Label>
              <Select name="payment_method" value={method} onValueChange={(value) => setMethod(value ?? "cash")}>
                <SelectTrigger id="payment_method" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(PAYMENT_METHOD_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {method === "mpesa" && (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="mpesa_transaction_id">M-Pesa Code</Label>
                  <Input id="mpesa_transaction_id" name="mpesa_transaction_id" placeholder="e.g. QGH7XXXXX" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="mpesa_phone">M-Pesa Phone</Label>
                  <Input id="mpesa_phone" name="mpesa_phone" placeholder="07XXXXXXXX" />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="notes">Notes</Label>
              <Input id="notes" name="notes" placeholder="Optional" />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? "Saving…" : "Record Payment"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
