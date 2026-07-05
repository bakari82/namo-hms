"use client";

import { useTransition } from "react";
import { Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { startVisitFromAppointment } from "@/lib/actions/clinical";

export function StartVisitButton({ appointmentId }: { appointmentId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={isPending}
      onClick={() => startTransition(() => startVisitFromAppointment(appointmentId))}
    >
      <Stethoscope className="h-4 w-4" />
      Start Visit
    </Button>
  );
}
