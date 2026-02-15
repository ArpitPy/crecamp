export function otpEmailTemplate(params: {
  otp: string
  purpose: "verify" | "login" | "reset"
}) {
  const title =
    params.purpose === "verify"
      ? "Verify your email"
      : params.purpose === "login"
      ? "Login to Crecamp"
      : "Reset your password"

  return `
    <h2>${title}</h2>
    <p>Your one-time code:</p>
    <h1>${params.otp}</h1>
    <p>This code expires in 10 minutes.</p>
    <p>If you didn’t request this, ignore this email.</p>
  `
}
