export const PASSWORD_POLICY = {
  minLength: 8,
  maxLength: 64,
  requireUppercase: true,
  requireLowercase: true,
  requireNumber: true,
  requireSpecial: true,
}

export function validatePasswordStrength(password: string): string | null {
  if (password.length < PASSWORD_POLICY.minLength) {
    return `Password must be at least ${PASSWORD_POLICY.minLength} characters`
  }

  if (password.length > PASSWORD_POLICY.maxLength) {
    return `Password must be at most ${PASSWORD_POLICY.maxLength} characters`
  }

  if (PASSWORD_POLICY.requireUppercase && !/[A-Z]/.test(password)) {
    return "Password must contain at least one uppercase letter"
  }

  if (PASSWORD_POLICY.requireLowercase && !/[a-z]/.test(password)) {
    return "Password must contain at least one lowercase letter"
  }

  if (PASSWORD_POLICY.requireNumber && !/[0-9]/.test(password)) {
    return "Password must contain at least one number"
  }

  if (PASSWORD_POLICY.requireSpecial && !/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) {
    return "Password must contain at least one special character"
  }

  return null // ✅ valid
}
