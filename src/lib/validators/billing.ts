import { z } from "zod";

export const paymentSchema = z.object({
  amount: z.coerce.number().positive("Enter an amount greater than zero"),
  payment_method: z.enum(["cash", "mpesa", "nhif", "sha", "bank_transfer", "insurance_other"]),
  mpesa_transaction_id: z.string().max(50).optional().or(z.literal("")),
  mpesa_phone: z.string().max(20).optional().or(z.literal("")),
  notes: z.string().max(500).optional().or(z.literal("")),
});

export type PaymentInput = z.infer<typeof paymentSchema>;
