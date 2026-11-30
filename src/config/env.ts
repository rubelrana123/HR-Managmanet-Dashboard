import { z } from "zod";

const schema = z.object({
  NEXT_PUBLIC_API_URL: z.url().default("http://localhost:5000/api/v1"),
});

// NEXT_PUBLIC_* must be referenced literally so Next can inline them in the client bundle.
export const env = schema.parse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
});
