import { z } from "zod";

export const labResultSchema = z.object({
  result: z.string().min(1, "Enter a result").max(1000),
  unit: z.string().max(50).optional().or(z.literal("")),
  reference_range: z.string().max(100).optional().or(z.literal("")),
  notes: z.string().max(500).optional().or(z.literal("")),
});

export type LabResultInput = z.infer<typeof labResultSchema>;
