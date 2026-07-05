import { z } from "zod";

export const patientFormSchema = z.object({
  first_name: z.string().min(1, "First name is required").max(100),
  last_name: z.string().min(1, "Last name is required").max(100),
  date_of_birth: z
    .string()
    .min(1, "Date of birth is required")
    .refine((val) => new Date(val) <= new Date(), "Date of birth cannot be in the future"),
  gender: z.enum(["male", "female", "other"], { message: "Select a gender" }),
  national_id: z.string().max(20).optional().or(z.literal("")),
  phone: z
    .string()
    .max(20)
    .regex(/^(\+?254|0)[17]\d{8}$/, "Enter a valid Kenyan phone number")
    .optional()
    .or(z.literal("")),
  next_of_kin_name: z.string().max(150).optional().or(z.literal("")),
  next_of_kin_phone: z.string().max(20).optional().or(z.literal("")),
  next_of_kin_relationship: z.string().max(50).optional().or(z.literal("")),
  blood_group: z
    .enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"])
    .optional()
    .or(z.literal("")),
  allergies: z.string().max(500).optional().or(z.literal("")),
  nhif_number: z.string().max(30).optional().or(z.literal("")),
  sha_number: z.string().max(30).optional().or(z.literal("")),
});

export type PatientFormInput = z.infer<typeof patientFormSchema>;

export const patientSearchSchema = z.object({
  query: z.string().trim().min(1).max(100),
});
