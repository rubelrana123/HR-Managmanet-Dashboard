import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(6, "Password must be 6–20 characters").max(20, "Password must be 6–20 characters"),
});

export type LoginInput = z.infer<typeof loginSchema>;
