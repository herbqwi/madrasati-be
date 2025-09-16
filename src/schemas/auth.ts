import { z } from "zod";
import { validatePalestinianId } from "@/lib/validate-palestinian-id";

export const signInBodySchema = z.object({
  citizenshipId: z
    .string()
    .min(1)
    .regex(/^\d{9}$/)
    .refine(validatePalestinianId, { message: "Invalid citizenship id" }),
  password: z.string().min(1),
  rememberMe: z.boolean().optional(),
});

export const signUpBodySchema = z.object({
  citizenshipId: z.string().min(1),
  password: z.string().min(6),
  role: z.string().default("student"),
});
