import { z } from "zod"

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
})

export const signupSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
  inviteToken: z.string(),
})

export const payoutSchema = z.object({
  contractId: z.string(),
})
