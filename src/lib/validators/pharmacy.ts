import { z } from "zod";

export const stockReceiveSchema = z.object({
  quantity: z.coerce.number().positive("Enter a quantity greater than zero"),
  notes: z.string().max(500).optional().or(z.literal("")),
});

export type StockReceiveInput = z.infer<typeof stockReceiveSchema>;

export const medicineFormSchema = z.object({
  name: z.string().min(1, "Enter a medicine name").max(200),
  generic_name: z.string().max(200).optional().or(z.literal("")),
  category: z.string().max(100).optional().or(z.literal("")),
  unit: z.string().min(1, "Enter a unit").max(50),
  stock_quantity: z.coerce.number().min(0),
  reorder_level: z.coerce.number().min(0),
  buying_price: z.coerce.number().min(0),
  selling_price: z.coerce.number().min(0),
  expiry_date: z.string().optional().or(z.literal("")),
  supplier: z.string().max(200).optional().or(z.literal("")),
});

export type MedicineFormInput = z.infer<typeof medicineFormSchema>;
