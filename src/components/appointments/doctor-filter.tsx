"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function DoctorFilter({ doctors }: { doctors: { id: string; full_name: string }[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function updateDoctor(value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === "all") params.delete("doctor");
    else params.set("doctor", value);
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <Select value={searchParams.get("doctor") ?? "all"} onValueChange={updateDoctor}>
      <SelectTrigger className="w-full sm:w-56">
        <SelectValue placeholder="All doctors" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All doctors</SelectItem>
        {doctors.map((doctor) => (
          <SelectItem key={doctor.id} value={doctor.id}>
            Dr. {doctor.full_name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
