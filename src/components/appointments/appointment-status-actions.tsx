"use client";

import { useState, useTransition } from "react";
import { MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cancelAppointment, updateAppointmentStatus } from "@/lib/actions/appointments";
import type { AppointmentStatus } from "@/types/database";

const NEXT_STATUS: Record<string, { label: string; status: AppointmentStatus }[]> = {
  scheduled: [
    { label: "Mark as Arrived", status: "arrived" },
    { label: "Mark as No-show", status: "no_show" },
  ],
  arrived: [{ label: "Start Consultation", status: "in_progress" }],
  in_progress: [{ label: "Mark as Completed", status: "completed" }],
};

export function AppointmentStatusActions({ id, status }: { id: string; status: string }) {
  const [isPending, startTransition] = useTransition();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reason, setReason] = useState("");
  const transitions = NEXT_STATUS[status] ?? [];
  const canCancel = status === "scheduled" || status === "arrived";

  function handleUpdate(nextStatus: AppointmentStatus) {
    startTransition(async () => {
      await updateAppointmentStatus(id, nextStatus);
    });
  }

  function handleCancel() {
    startTransition(async () => {
      await cancelAppointment(id, reason);
      setCancelOpen(false);
      setReason("");
    });
  }

  if (transitions.length === 0 && !canCancel) return null;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" disabled={isPending} />}>
          <MoreVertical className="h-4 w-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {transitions.map((t) => (
            <DropdownMenuItem key={t.status} onClick={() => handleUpdate(t.status)}>
              {t.label}
            </DropdownMenuItem>
          ))}
          {canCancel && (
            <DropdownMenuItem variant="destructive" onClick={() => setCancelOpen(true)}>
              Cancel Appointment
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Appointment</DialogTitle>
            <DialogDescription>Provide a reason for cancelling this appointment.</DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="cancel-reason">Reason</Label>
            <Input id="cancel-reason" value={reason} onChange={(e) => setReason(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelOpen(false)}>
              Keep Appointment
            </Button>
            <Button variant="destructive" onClick={handleCancel} disabled={isPending}>
              Confirm Cancellation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
