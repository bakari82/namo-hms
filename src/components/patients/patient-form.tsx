"use client";

import { useActionState, useRef, useState } from "react";
import { UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createPatient, type PatientActionState } from "@/lib/actions/patients";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const initialState: PatientActionState = {};

export function PatientForm() {
  const [state, formAction, pending] = useActionState(createPatient, initialState);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const errors = state.fieldErrors ?? {};

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) {
      setPhotoPreview(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(reader.result as string);
    reader.readAsDataURL(file);
  }

  return (
    <form action={formAction} className="space-y-6">
      {state.error && (
        <div className="rounded-card border border-namo-danger/30 bg-namo-danger/5 px-4 py-2.5 text-sm text-namo-danger">
          {state.error}
        </div>
      )}

      <section className="rounded-card border border-namo-border bg-namo-card p-5">
        <h2 className="mb-4 text-sm font-semibold text-namo-neutral-dark">Photo</h2>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-card border border-dashed border-namo-border bg-namo-surface"
          >
            {photoPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoPreview} alt="Patient preview" className="h-full w-full object-cover" />
            ) : (
              <UserRound className="h-8 w-8 text-namo-neutral-mid" />
            )}
          </button>
          <div>
            <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
              Upload photo
            </Button>
            <p className="mt-1.5 text-xs text-namo-neutral-mid">JPG or PNG, up to 5MB. Optional.</p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            name="photo"
            accept="image/png,image/jpeg"
            className="hidden"
            onChange={handlePhotoChange}
          />
        </div>
      </section>

      <section className="rounded-card border border-namo-border bg-namo-card p-5">
        <h2 className="mb-4 text-sm font-semibold text-namo-neutral-dark">Demographics</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="first_name">First name *</Label>
            <Input id="first_name" name="first_name" required />
            {errors.first_name && <p className="text-xs text-namo-danger">{errors.first_name}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="last_name">Last name *</Label>
            <Input id="last_name" name="last_name" required />
            {errors.last_name && <p className="text-xs text-namo-danger">{errors.last_name}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="date_of_birth">Date of birth *</Label>
            <Input id="date_of_birth" name="date_of_birth" type="date" required />
            {errors.date_of_birth && <p className="text-xs text-namo-danger">{errors.date_of_birth}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="gender">Gender *</Label>
            <Select name="gender" required>
              <SelectTrigger id="gender" className="w-full">
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
            {errors.gender && <p className="text-xs text-namo-danger">{errors.gender}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="national_id">National ID</Label>
            <Input id="national_id" name="national_id" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone number</Label>
            <Input id="phone" name="phone" placeholder="07XX XXX XXX" />
            {errors.phone && <p className="text-xs text-namo-danger">{errors.phone}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="blood_group">Blood group</Label>
            <Select name="blood_group">
              <SelectTrigger id="blood_group" className="w-full">
                <SelectValue placeholder="Unknown" />
              </SelectTrigger>
              <SelectContent>
                {BLOOD_GROUPS.map((bg) => (
                  <SelectItem key={bg} value={bg}>
                    {bg}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="allergies">Known allergies</Label>
            <Input id="allergies" name="allergies" placeholder="e.g. Penicillin, Peanuts (comma-separated)" />
          </div>
        </div>
      </section>

      <section className="rounded-card border border-namo-border bg-namo-card p-5">
        <h2 className="mb-4 text-sm font-semibold text-namo-neutral-dark">Next of Kin</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="next_of_kin_name">Full name</Label>
            <Input id="next_of_kin_name" name="next_of_kin_name" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="next_of_kin_phone">Phone number</Label>
            <Input id="next_of_kin_phone" name="next_of_kin_phone" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="next_of_kin_relationship">Relationship</Label>
            <Input id="next_of_kin_relationship" name="next_of_kin_relationship" placeholder="e.g. Spouse" />
          </div>
        </div>
      </section>

      <section className="rounded-card border border-namo-border bg-namo-card p-5">
        <h2 className="mb-4 text-sm font-semibold text-namo-neutral-dark">Insurance</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="nhif_number">NHIF number</Label>
            <Input id="nhif_number" name="nhif_number" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sha_number">SHA number</Label>
            <Input id="sha_number" name="sha_number" />
          </div>
        </div>
      </section>

      <div className="flex justify-end gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Registering…" : "Register Patient"}
        </Button>
      </div>
    </form>
  );
}
