export const RATE_LIMITS = {
  LOGIN: { limit: 5, windowMs: 10 * 60 * 1000 },
  SIGNUP: { limit: 5, windowMs: 60 * 60 * 1000 },
  OTP_VERIFY: { limit: 3, windowMs: 30 * 60 * 1000 },
  OTP_RESEND: { limit: 2, windowMs: 30 * 60 * 1000 },
  ENROLL: { limit: 5, windowMs: 60 * 60 * 1000 },
  SUBMIT: { limit: 3, windowMs: 60 * 60 * 1000 },
  ADMIN_PAYOUT: { limit: 10, windowMs: 60 * 60 * 1000 },
}
