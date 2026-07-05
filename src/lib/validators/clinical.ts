import { z } from "zod";

export const vitalsSchema = z.object({
  temperature: z.coerce.number().min(25).max(45).optional(),
  blood_pressure_systolic: z.coerce.number().int().min(50).max(300).optional(),
  blood_pressure_diastolic: z.coerce.number().int().min(30).max(200).optional(),
  pulse_rate: z.coerce.number().int().min(20).max(250).optional(),
  respiratory_rate: z.coerce.number().int().min(5).max(80).optional(),
  oxygen_saturation: z.coerce.number().int().min(50).max(100).optional(),
  weight: z.coerce.number().min(0.5).max(400).optional(),
  height: z.coerce.number().min(20).max(250).optional(),
  blood_glucose: z.coerce.number().min(0).max(60).optional(),
  notes: z.string().max(1000).optional().or(z.literal("")),
});

export type VitalsInput = z.infer<typeof vitalsSchema>;

export const soapNoteSchema = z.object({
  subjective: z.string().max(4000).optional().or(z.literal("")),
  objective: z.string().max(4000).optional().or(z.literal("")),
  assessment: z.string().max(4000).optional().or(z.literal("")),
  plan: z.string().max(4000).optional().or(z.literal("")),
});

export type SoapNoteInput = z.infer<typeof soapNoteSchema>;

export const prescriptionItemSchema = z.object({
  medicine_id: z.string().uuid(),
  dosage: z.string().min(1).max(100),
  frequency: z.string().min(1).max(100),
  duration: z.string().min(1).max(100),
  quantity: z.coerce.number().positive(),
  instructions: z.string().max(300).optional().or(z.literal("")),
});

export type PrescriptionItemInput = z.infer<typeof prescriptionItemSchema>;

export const labRequestSchema = z.object({
  test_ids: z.array(z.string().uuid()).min(1, "Select at least one test"),
  priority: z.enum(["routine", "urgent", "stat"]),
  notes: z.string().max(500).optional().or(z.literal("")),
});

export type LabRequestInput = z.infer<typeof labRequestSchema>;
