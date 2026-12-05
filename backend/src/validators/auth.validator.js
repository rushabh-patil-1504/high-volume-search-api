import { z } from "zod";

export const loginSchema = z.object({
    body: z.object({
        email: z
            .string()
            .trim()
            .email("Invalid email address")
            .max(255)
            .transform(value => value.toLowerCase()),

        password: z
            .string()
            .min(1, "Password is required")
            .max(72, "Password is too long")
    })
});